// Regression tests for the independent review of 15.12.2026: every way that was found around the recovery, revocation,
// last-factor and approval rules. Integrated system (Keycloak, our service, PostgreSQL), synthetic data.
// Run: node --env-file=../.env --test --test-force-exit --test-concurrency=1 test/lifecycle.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import type { Page } from "playwright-core";
import { admin, adminJson, authRequest, linkIn, submitLogin, totp, waitCallback } from "./kc-lib.ts";
import { configurationProblems } from "../integrated/hardening.ts";
import { PW, setup, sleep, text, type Fixture, type Person } from "./integrated-lib.ts";
import { IdpSync } from "../integrated/idp-sync.ts";
import pg from "pg";

const THIEF_PW = "a-thief-chosen-passphrase-55";
let f: Fixture, A: string;
// No timer: every effect below comes from the request itself or from a run that the test starts.
before(async () => { f = await setup({ syncEveryMs: 0 }); A = f.A; });
after(async () => { await f?.close(); });

const users = () => `/${f.REALM}/users`;
const submit = async (page: Page) => { await page.locator("button[type=submit], input[type=submit]").first().click(); await page.waitForLoadState(); };
const exportAs = (cookie: string) => f.call(`/api/b/${A}/export`, { cookie });
const count = async (p: Person, kind: string) => (await f.messages(p)).filter((m) => m === kind).length;
const dropFactors = async (p: Person) => { for (const c of await f.strong(p)) assert.equal((await admin(`${users()}/${p.sub}/credentials/${c.id}`, { method: "DELETE" })).status, 204); };
const nextPeriod = () => sleep((30 - (Date.now() / 1000) % 30) * 1000 + 500);

/** What somebody with the mail box can do: reset the password through the mail. `secret`: a TOTP that they have enrolled. */
async function resetByMail(p: Person, password: string, secret?: string): Promise<void> {
  const ctx = await f.newCtx(), page = await ctx.newPage(), from = f.smtp.mails.length;
  try {
    await page.goto(authRequest(f.REALM, "web", { acr_values: "g2" }).url);
    await page.click("a[href*='reset-credentials']"); await page.fill("#username", p.name); await submit(page);
    await page.goto(linkIn((await f.waitMail(from, p.name)).text)!);
    if (secret) { await page.waitForSelector("#otp"); await page.fill("#otp", totp(secret)); await page.click("#kc-login"); }
    await page.waitForSelector("#password-new");
    await page.fill("#password-new", password); await page.fill("#password-confirm", password); await submit(page);
  } finally { await ctx.close(); }
}
/** Opens the enrolment link and sets up a TOTP; returns its seed. */
async function enrol(link: string, label = "second"): Promise<string> {
  const ctx = await f.newCtx(), page = await ctx.newPage();
  try {
    await page.goto(link); await page.locator("#kc-info-message a").first().click(); await page.click("#mode-manual");
    const secret = (await page.locator("#kc-totp-secret-key").innerText()).replace(/\s+/g, "");
    await page.fill("#totp", totp(secret));
    if (await page.locator("#userLabel").count()) await page.fill("#userLabel", label); // required for a second device, must be unique
    await page.click("#saveTOTPBtn"); await page.waitForSelector("text=/has been updated/i");
    return secret;
  } finally { await ctx.close(); }
}
const reenrol = (p: Person) => f.svc.sync.startReenrolment(p.user, p.sub, "CONFIGURE_TOTP", "web", "http://localhost:3998/cb");
/** Signs in at our service with password and code; returns the session cookie, if one was given, and the page text. */
async function trySignIn(p: Person, password: string, secret: string): Promise<{ sid?: string; text: string }> {
  const ctx = await f.newCtx(), page = await ctx.newPage();
  try {
    await page.goto(`${f.svc.base}/login`); await submitLogin(page, p.name, password); await page.waitForLoadState();
    if (await page.locator("#otp").count()) { await page.fill("#otp", totp(secret)); await page.click("#kc-login"); await page.waitForURL(/\/callback/, { timeout: 15000 }).catch(() => {}); }
    return { sid: (await ctx.cookies(f.svc.base)).find((c) => c.name === "sid")?.value, text: await text(page) };
  } finally { await ctx.close(); }
}
async function apiKey(owner: string | null): Promise<Record<string, string>> {
  const id = randomBytes(6).toString("hex"), secret = randomBytes(24).toString("base64url");
  await f.ownerDb.query("insert into sec.api_key (id, key_hash, owner_id, service_name, business_id) values ($1, $2, $3, $4, $5)", [id, createHash("sha256").update(secret).digest("hex"), owner, owner ? null : "job", A]);
  return { "x-api-key": `${id}.${secret}` };
}
const setEnabled = async (p: Person, enabled: boolean) => adminJson(`${users()}/${p.sub}`, { method: "PUT", body: JSON.stringify({ ...(await adminJson(`${users()}/${p.sub}`)), enabled }) });

// --- C1: the mail box alone --------------------------------------------------------------------------------------------

test("recovery without a factor: a password that was reset through the mail before the re-enrolment, or no recorded state, stops it; no mail is sent", async () => {
  const p = await f.person("before"); await f.member(p, A, "admin"); await f.see(p);
  await dropFactors(p);
  await resetByMail(p, THIEF_PW); // nothing asks for a factor, because none is left
  const mails = f.smtp.mails.length;
  assert.equal(await reenrol(p), "review");
  assert.deepEqual(await f.blocks(p), ["recovery_review"]);
  await sleep(1000); assert.equal(f.smtp.mails.length, mails, "no enrolment link");
  const q = await f.person("unknown", { factor: "none" }); // never seen by our service: nothing to judge the password by
  assert.equal(await reenrol(q), "review");
});

test("recovery without a factor: a password reset during the re-enrolment is found although a synchroniser run that began earlier is still under way", async () => {
  const p = await f.person("during"); await f.member(p, A, "admin"); await f.see(p);
  await dropFactors(p);
  const from = f.smtp.mails.length;
  assert.equal(await reenrol(p), "started");
  const secret = await enrol(linkIn((await f.waitMail(from, p.name)).text)!);
  await nextPeriod();
  let release!: () => void;
  f.svc.sync.pauseInRun = new Promise((r) => { release = r; });
  const early = f.svc.sync.runOnce(); // has read the events, knows nothing of the reset
  await sleep(300);
  await resetByMail(p, THIEF_PW, secret); // the thief passes the code question with the factor enrolled by mail
  setTimeout(() => { f.svc.sync.pauseInRun = null; release(); }, 3000);
  await nextPeriod();
  const r = await trySignIn(p, THIEF_PW, secret); await early;
  assert.equal(r.sid, undefined, r.text);
  assert.ok((await f.blocks(p)).includes("recovery_review"), JSON.stringify(await f.blocks(p)));
});

test("controlled recovery of a stopped account: mail, new factor and the old password give access again, with a waiting period", async () => {
  const p = await f.person("comeback"); await f.member(p, A, "admin");
  const s = await f.signIn(p); await s.ctx.close();
  await dropFactors(p);
  await f.svc.sync.runFresh();
  assert.deepEqual(await f.blocks(p), [`no_strong_authenticator:${f.svc.sync.issuer}`]);
  const from = f.smtp.mails.length;
  assert.equal(await reenrol(p), "started");
  const secret = await enrol(linkIn((await f.waitMail(from, p.name)).text)!);
  await nextPeriod();
  const r = await trySignIn(p, PW, secret);
  assert.ok(r.sid, r.text);
  assert.deepEqual(await f.blocks(p), []);
  assert.equal((await f.orders(`sid=${r.sid}`)).status, 200);
  assert.equal((await exportAs(`sid=${r.sid}`)).body.error, "waiting_period");
});

// --- I1 / I6: changes without a user event, clocks ---------------------------------------------------------------------

test("a password set by a Keycloak administrator (no user event) ends the sessions at the next sensitive request and at the next run, is notified once and starts the waiting period", async () => {
  const p = await f.person("byadmin"), q = await f.person("byadmin2"); for (const x of [p, q]) await f.member(x, A, "admin");
  const sp = await f.signIn(p), sq = await f.signIn(q);
  assert.equal((await exportAs(sp.cookie)).status, 200);
  await sleep(1100);
  for (const x of [p, q]) assert.equal((await admin(`${users()}/${x.sub}/reset-password`, { method: "PUT", body: JSON.stringify({ type: "password", value: THIEF_PW, temporary: false }) })).status, 204);
  assert.equal((await exportAs(sp.cookie)).status, 401, "the sensitive request itself finds it");
  await f.svc.sync.runFresh(); await f.svc.sync.runFresh();
  assert.equal((await f.orders(sq.cookie)).status, 401, "the run finds it");
  assert.equal(await count(q, "password_changed"), 1);
  await sp.ctx.close(); await sq.ctx.close();
  await sleep(1100);
  const again = await f.signIn(q, { password: THIEF_PW });
  assert.equal((await exportAs(again.cookie)).body.error, "waiting_period");
  await again.ctx.close();
});

test("a wrong clock in our process changes neither the event cursor nor the lease", async () => {
  await f.svc.sync.runFresh();
  const real = Date.now, issuer = f.svc.sync.issuer;
  for (const shift of [3600_000, -3600_000]) {
    Date.now = () => real() + shift;
    try { await f.svc.sync.runFresh(); } finally { Date.now = real; }
    const r = (await f.ownerDb.query("select cursor_ms, extract(epoch from now() - last_ok)::float8 age from sec.idp_sync where issuer = $1", [issuer])).rows[0];
    assert.ok(Math.abs(Number(r.cursor_ms) - Date.now()) < 5000, `cursor ${Number(r.cursor_ms) - Date.now()} ms from now`);
    assert.ok(r.age >= 0 && r.age < 5, `lease age ${r.age} s`);
  }
});

test("two identity-provider instances have separate cursors, leases and sessions: one that works does not cover for one that does not", async () => {
  const p = await f.person("twoidp"); await f.member(p, A, "member");
  const s = await f.signIn(p);
  const pool = new pg.Pool({ connectionString: f.dbUrl("auth"), max: 3 }), pool2 = new pg.Pool({ connectionString: f.dbUrl("auth"), max: 4 });
  const second = new IdpSync({ db: pool, locks: pool2, runLocks: pool2, kc: new URL(f.svc.sync.issuer).origin, realm: f.REALM, client: f.identityClient });
  (second as any).issuer = "http://other.example.test/realms/second"; // another instance, as far as our state is concerned
  try {
    await second.runOnce();
    assert.equal((await f.orders(s.cookie)).status, 200, "the run of the other instance does not end sessions that are not its own");
    await f.ownerDb.query("update sec.idp_sync set last_ok = now() - interval '1 hour' where issuer = $1", [f.svc.sync.issuer]);
    await second.runOnce();
    assert.equal((await f.orders(s.cookie)).body.error, "identity_state_not_confirmed");
  } finally { await pool.end(); await pool2.end(); await f.svc.sync.runFresh(); }
  assert.equal((await f.orders(s.cookie)).status, 200);
  await s.ctx.close();
});

// --- I2: lost answers ----------------------------------------------------------------------------------------------------

test("a removal whose answer was lost still has all of its effects, from the next run", async () => {
  const p = await f.person("lostanswer"); await f.member(p, A, "member"); await f.idpUser("ext-lost");
  const s = await f.signIn(p);
  const page = await s.ctx.newPage();
  await page.goto(`${f.svc.base}/me/links/local-idp/start`); await page.locator("input[type=submit], button[type=submit]").first().click();
  await submitLogin(page, "ext-lost", PW); await page.waitForURL(/\/callback/);
  await f.svc.sync.runFresh(); await f.endWait(p);
  const cookie = await f.sidOf(s.ctx);
  await sleep(1100);
  f.svc.sync.loseAnswerOnce = /DELETE .*\/federated-identity\//;
  assert.equal((await f.post("/me/links/local-idp/remove", cookie)).status, 503);
  assert.deepEqual(await f.links(p), [], "it was carried out");
  await f.svc.sync.runFresh();
  assert.equal((await f.orders(cookie)).status, 401, "sessions ended");
  assert.equal(await count(p, "identity_unlinked:local-idp"), 1);
  assert.equal((await f.ownerDb.query("select count(*)::int n from core.external_identity where user_id = $1", [p.user])).rows[0].n, 0);
  await s.ctx.close();
});

// --- I3: people without an open session ------------------------------------------------------------------------------------

test("a person without an open session who is disabled at Keycloak: personal API key and open approvals stop; an execution asks for both people first", async () => {
  const ann = await f.person("ann"), ben = await f.person("ben"), key = await apiKey(ben.user), job = await apiKey(null);
  await f.member(ann, A, "owner"); await f.member(ben, A, "admin");
  const approve = async (value: string) => {
    const sa = await f.signIn(ann), sb = await f.signIn(ben);
    const id = (await f.post(`/api/b/${A}/approvals`, sa.cookie, { value })).body.id as string;
    assert.equal((await f.post(`/api/b/${A}/approvals`, sb.cookie, { decide: id, approve: true })).status, 200);
    await f.ownerDb.query("update sec.session set revoked_at = now() where user_id = $1", [ben.user]); await sb.ctx.close();
    return { id, sa };
  };
  const status = async (id: string) => (await f.ownerDb.query("select status from sec.approval where id = $1", [id])).rows[0].status;
  const one = await approve("v1");
  assert.equal((await f.call("/api/key/orders", key)).status, 200);
  await setEnabled(ben, false);
  assert.equal((await f.post(`/api/b/${A}/setting/execute`, one.sa.cookie, { approval: one.id, value: "v1" })).status, 409, "found by the execution itself, without a run");
  assert.equal(await status(one.id), "invalid");
  await setEnabled(ben, true); await f.svc.sync.runFresh(); assert.deepEqual(await f.blocks(ben), []);
  const two = await approve("v2");
  await setEnabled(ben, false);
  assert.equal((await f.call("/api/key/setting/execute", job, { method: "POST", body: JSON.stringify({ approval: two.id, value: "v2" }) })).status, 409, "the same over the API-key channel");
  await setEnabled(ben, true); await f.svc.sync.runFresh();
  const three = await approve("v3");
  await setEnabled(ben, false); await f.svc.sync.runFresh();
  assert.equal((await f.call("/api/key/orders", key)).status, 403, "the personal key, found by the run");
  assert.equal(await status(three.id), "invalid");
  await setEnabled(ben, true); await f.svc.sync.runFresh();
  // While Keycloak cannot be asked: nothing is carried out, and a personal key stops when the lease ends.
  const four = await approve("v4");
  f.svc.sync.partitioned = true;
  try {
    assert.equal((await f.call("/api/key/setting/execute", job, { method: "POST", body: JSON.stringify({ approval: four.id, value: "v4" }) })).status, 503);
    await f.ownerDb.query("update sec.idp_sync set last_ok = now() - interval '1 hour'");
    assert.equal((await f.call("/api/key/orders", key)).body.error, "identity_state_not_confirmed");
    assert.equal((await f.call("/api/key/orders", job)).status, 200, "a service key does not depend on a person");
  } finally { f.svc.sync.partitioned = false; await f.svc.sync.runFresh(); }
  assert.equal((await f.call("/api/key/setting/execute", job, { method: "POST", body: JSON.stringify({ approval: four.id, value: "v4" }) })).status, 200);
  for (const x of [one, two, three, four]) await x.sa.ctx.close();
});

// --- I4: one person's failure ------------------------------------------------------------------------------------------------

test("a deleted person or a person who cannot be read holds back nobody else; the one who cannot be read is refused when the lease time has passed", async () => {
  const gone = await f.person("gone"), sick = await f.person("sick"), well = await f.person("well"), other = await f.person("other4");
  for (const x of [gone, sick, well, other]) await f.member(x, A, "member");
  const [sg, ss, sw, so] = [await f.signIn(gone), await f.signIn(sick), await f.signIn(well), await f.signIn(other)];
  await sleep(1100);
  // Events of `gone` and `sick` come first in the log, then they can no longer be read.
  for (const [x, secretOf] of [[gone, gone], [sick, sick]] as const) { const ctx = await f.newCtx(), page = await ctx.newPage(), from = f.smtp.mails.length;
    await page.goto(authRequest(f.REALM, "web", { acr_values: "g2" }).url); await page.click("a[href*='reset-credentials']"); await page.fill("#username", x.name); await submit(page);
    await page.goto(linkIn((await f.waitMail(from, x.name)).text)!); await f.fillOtp(page, secretOf); await page.waitForSelector("#password-new");
    await page.fill("#password-new", THIEF_PW); await page.fill("#password-confirm", THIEF_PW); await submit(page); await ctx.close(); }
  assert.equal((await admin(`${users()}/${gone.sub}`, { method: "DELETE" })).status, 204);
  f.svc.sync.brokenFor = new RegExp(`/users/${sick.sub}`);
  f.svc.state.dropBackchannel = true;
  await admin(`${users()}/${other.sub}/logout`, { method: "POST" });
  try {
    const before = (await f.ownerDb.query("select last_ok from sec.idp_sync where issuer = $1", [f.svc.sync.issuer])).rows[0].last_ok;
    await f.svc.sync.runFresh();
    console.log(`run with two unreadable people: ${f.svc.sync.lastError}`);
    assert.match(f.svc.sync.lastError!, /held back/);
    assert.ok((await f.ownerDb.query("select last_ok > $2 ok from sec.idp_sync where issuer = $1", [f.svc.sync.issuer, before])).rows[0].ok, "the lease of everybody else is renewed");
    assert.equal((await f.orders(sg.cookie)).status, 401, "deleted: stopped");
    assert.deepEqual(await f.blocks(gone), [`idp_disabled:${f.svc.sync.issuer}`]);
    assert.equal((await f.orders(so.cookie)).status, 401, "a logout after the poison event is still found");
    assert.equal((await f.orders(sw.cookie)).status, 200);
    assert.equal((await f.orders(ss.cookie)).status, 200, "inside the lease time");
    await f.ownerDb.query("update sec.identity_state set unconfirmed_since = now() - interval '1 hour' where user_id = $1", [sick.user]); // the time passes
    await f.svc.sync.runFresh();
    assert.equal((await f.orders(ss.cookie)).body.error, "identity_state_not_confirmed");
    assert.equal((await f.orders(sw.cookie)).status, 200);
  } finally { f.svc.sync.brokenFor = null; f.svc.state.dropBackchannel = false; }
  // Readable again: the event that was held back has not been passed over.
  await f.svc.sync.runFresh();
  assert.equal(f.svc.sync.lastError, null);
  assert.equal((await f.orders(ss.cookie)).status, 401); assert.equal(await count(sick, "password_changed"), 1);
  for (const s of [sg, ss, sw, so]) await s.ctx.close();
});

test("an event that could not be handled is not passed over: a factor that was added and removed again in the meantime is still notified and ends the sessions", async () => {
  const p = await f.person("heldback"); await f.member(p, A, "member");
  const s = await f.signIn(p), from = f.smtp.mails.length;
  await f.svc.sync.runFresh(); await sleep(1100);
  await admin(`${users()}/${p.sub}/execute-actions-email?client_id=web&redirect_uri=${encodeURIComponent("http://localhost:3998/cb")}`, { method: "PUT", body: JSON.stringify(["CONFIGURE_TOTP"]) });
  await enrol(linkIn((await f.waitMail(from, p.name)).text)!);
  const extra = (await f.strong(p)).find((c) => c.userLabel === "second")!;
  f.svc.sync.brokenFor = new RegExp(`/users/${p.sub}`);
  try { await f.svc.sync.runFresh(); assert.match(f.svc.sync.lastError!, /held back/); } finally { f.svc.sync.brokenFor = null; }
  assert.equal((await admin(`${users()}/${p.sub}/credentials/${extra.id}`, { method: "DELETE" })).status, 204); // the live state is the old one again
  await f.svc.sync.runFresh();
  assert.equal(await count(p, "authenticator_added:otp"), 1);
  assert.equal((await f.orders(s.cookie)).status, 401);
  await s.ctx.close();
});

test("a recovery just before the first sign-in at our service is seen although an earlier run is still under way: waiting period from the start", async () => {
  const p = await f.person("firstsight"); await f.member(p, A, "admin");
  await f.svc.sync.runFresh();
  let release!: () => void;
  f.svc.sync.pauseInRun = new Promise((r) => { release = r; });
  const early = f.svc.sync.runOnce(); await sleep(300);
  const ctx = await f.newCtx(), page = await ctx.newPage(), from = f.smtp.mails.length;
  await page.goto(authRequest(f.REALM, "web", { acr_values: "g2" }).url); await page.click("a[href*='reset-credentials']"); await page.fill("#username", p.name); await submit(page);
  await page.goto(linkIn((await f.waitMail(from, p.name)).text)!); await f.fillOtp(page, p); await page.waitForSelector("#password-new");
  await page.fill("#password-new", THIEF_PW); await page.fill("#password-confirm", THIEF_PW); await submit(page); await ctx.close();
  await sleep(1100);
  setTimeout(() => { f.svc.sync.pauseInRun = null; release(); }, 8000);
  const s = await f.signIn(p, { password: THIEF_PW }); await early;
  assert.equal((await exportAs(s.cookie)).body.error, "waiting_period");
  await s.ctx.close();
});

// --- I5: reasons ---------------------------------------------------------------------------------------------------------------

test("a second reason for a lock is kept: enabling the person at Keycloak lifts only Keycloak's reason", async () => {
  const p = await f.person("reasons"); await f.member(p, A, "member");
  const s = await f.signIn(p); await s.ctx.close();
  await setEnabled(p, false); await f.see(p);
  await f.svc.sync.block(p.user, "incident"); await f.svc.sync.block(p.user, "incident");
  assert.deepEqual(await f.blocks(p), [`idp_disabled:${f.svc.sync.issuer}`, "incident"]);
  await setEnabled(p, true); await f.see(p);
  assert.deepEqual(await f.blocks(p), ["incident"]);
  await sleep(1100);
  const again = await f.signIn(p, { expect: /session_not_valid/ }); await again.ctx.close();
});

// --- C2: many requests at once --------------------------------------------------------------------------------------------------

test("thirty simultaneous removals by one person: one succeeds, a factor remains, everybody else keeps working", async () => {
  const p = await f.person("flood"), q = await f.person("bystander"); for (const x of [p, q]) await f.member(x, A, "member");
  const s = await f.signIn(p), sq = await f.signIn(q);
  // A second TOTP through the admin API is enough here: only the number of factors matters.
  const from = f.smtp.mails.length;
  await admin(`${users()}/${p.sub}/execute-actions-email?client_id=web&redirect_uri=${encodeURIComponent("http://localhost:3998/cb")}`, { method: "PUT", body: JSON.stringify(["CONFIGURE_TOTP"]) });
  await enrol(linkIn((await f.waitMail(from, p.name)).text)!);
  await f.svc.sync.runFresh(); await f.endWait(p);
  const factors = await f.strong(p); assert.equal(factors.length, 2);
  f.svc.state.pauseBeforeRemovalMs = 200;
  const t0 = Date.now();
  const all = Promise.all(Array.from({ length: 30 }, (_, i) => f.post(`/me/authenticators/${factors[i % 2].id}/remove`, s.cookie)));
  await sleep(100);
  const t1 = Date.now(); assert.equal((await f.orders(sq.cookie)).status, 200); const readMs = Date.now() - t1;
  const r = await all;
  f.svc.state.pauseBeforeRemovalMs = 0;
  const seen: Record<string, number> = {}; for (const x of r) seen[`${x.status} ${x.body.error ?? "removed"}`] = (seen[`${x.status} ${x.body.error ?? "removed"}`] ?? 0) + 1;
  console.log(`30 simultaneous removals in ${Date.now() - t0} ms: ${JSON.stringify(seen)}; another person's read meanwhile ${readMs} ms`);
  assert.equal(r.filter((x) => x.status === 200).length, 1);
  assert.ok(seen["503 busy"] >= 20, "nobody queues more than two requests");
  assert.ok(r.every((x) => [200, 401, 403, 409, 503].includes(x.status)));
  assert.equal((await f.strong(p)).length, 1);
  assert.ok(Date.now() - t0 < 20_000 && readMs < 3000);
  await s.ctx.close(); await sq.ctx.close();
});

// --- second review: other ways in with the mail box alone ----------------------------------------------------------------------

/** Opens an enrolment link up to the form with the new key, without sending it. */
async function openEnrolment(link: string) {
  const ctx = await f.newCtx(), page = await ctx.newPage();
  await page.goto(link); await page.locator("#kc-info-message a").first().click(); await page.click("#mode-manual");
  const secret = (await page.locator("#kc-totp-secret-key").innerText()).replace(/\s+/g, "");
  return { secret, ctx, page, send: async () => { await page.fill("#totp", totp(secret)); if (await page.locator("#userLabel").count()) await page.fill("#userLabel", "second"); await page.click("#saveTOTPBtn"); await page.waitForLoadState(); } };
}
const started = async (p: Person) => { const from = f.smtp.mails.length; assert.equal(await reenrol(p), "started"); return linkIn((await f.waitMail(from, p.name)).text)!; };

test("re-enrolment: only one link is alive; asking again sends no second one; if a factor was enrolled by mail but never used with the old password, asking again leads to a review", async () => {
  const p = await f.person("twice"); await f.member(p, A, "admin"); await f.see(p); await dropFactors(p);
  const link = await started(p), mails = f.smtp.mails.length;
  assert.equal(await reenrol(p), "already_started"); await sleep(800); assert.equal(f.smtp.mails.length, mails);
  await enrol(link); // the thief
  assert.equal(await reenrol(p), "review"); assert.ok((await f.blocks(p)).includes("recovery_review"));
  const q = await f.person("hasfactor"); await f.see(q);
  assert.equal(await reenrol(q), "factor_present"); assert.deepEqual(await f.blocks(q), []);
});

test("re-enrolment: a page that the thief opened with the same link before gives no second factor (Keycloak accepts one use of a link)", async () => {
  for (const when of ["before", "after"]) {
    const p = await f.person(`parallel-${when}`); await f.member(p, A, "admin"); await f.see(p); await dropFactors(p);
    const link = await started(p), thief = await openEnrolment(link), own = await openEnrolment(link);
    await own.send();
    if (when === "before") await thief.send();
    await nextPeriod();
    const r = await trySignIn(p, PW, own.secret);
    if (when === "after") { assert.ok(r.sid, r.text); await thief.send(); await f.svc.sync.runFresh(); }
    const factors = (await f.strong(p)).length;
    console.log(`page opened twice with one link, thief sends ${when} the completion: ${factors} factors, blocks ${JSON.stringify(await f.blocks(p))}`);
    assert.equal(factors, 1);
    const t = await trySignIn(p, PW, thief.secret); assert.equal(t.sid, undefined);
    await thief.ctx.close(); await own.ctx.close();
  }
});

test("re-enrolment: a second factor that appears in any other way, before or after the completion, leads to a review", async () => {
  const direct = async (p: Person) => { const from = f.smtp.mails.length; // a link that did not come from startReenrolment
    await admin(`${users()}/${p.sub}/execute-actions-email?client_id=web&redirect_uri=${encodeURIComponent("http://localhost:3998/cb")}`, { method: "PUT", body: JSON.stringify(["CONFIGURE_TOTP"]) });
    return linkIn((await f.waitMail(from, p.name)).text)!; };
  for (const when of ["before", "after"]) {
    const p = await f.person(`second-${when}`); await f.member(p, A, "admin"); await f.see(p); await dropFactors(p);
    const secret = await enrol(await started(p)), link = await direct(p);
    if (when === "before") await enrol(link, "third");
    await nextPeriod();
    const r = await trySignIn(p, PW, secret);
    if (when === "before") assert.equal(r.sid, undefined, r.text);
    else { assert.ok(r.sid, r.text); await enrol(link, "third"); await f.svc.sync.runFresh(); assert.equal((await f.orders(`sid=${r.sid}`)).status, 401); }
    assert.deepEqual(await f.blocks(p), ["recovery_review"], when); assert.equal(await count(p, "recovery_review"), 1);
  }
});

/** Links a provider account at Keycloak directly. */
const linkProvider = async (p: Person, name: string) => { const ext = await f.idpUser(name); await adminJson(`${users()}/${p.sub}/federated-identity/local-idp`, { method: "POST", body: JSON.stringify({ identityProvider: "local-idp", userId: ext, userName: name }) }); };
/** Signs in with the password of `own` and then changes to the person of the provider account, in one browser flow. */
async function changePerson(own: Person, provider: string, secret: string) {
  const ctx = await f.newCtx(), page = await ctx.newPage();
  await page.goto(`${f.svc.base}/login`); const href = (await page.locator("#social-local-idp").getAttribute("href"))!;
  await submitLogin(page, own.name, PW); await page.waitForSelector("#otp");
  const form = new URL((await page.locator("form").first().getAttribute("action"))!, page.url()), u = new URL(href, page.url());
  u.searchParams.set("session_code", form.searchParams.get("session_code")!); await page.goto(u.href);
  await submitLogin(page, provider, PW); await page.waitForSelector("#otp"); await page.fill("#otp", totp(secret)); await page.click("#kc-login"); await page.waitForURL(/\/callback/);
  const out = { sid: (await ctx.cookies(f.svc.base)).find((c) => c.name === "sid")?.value, text: await text(page) };
  await ctx.close(); return out;
}

test("re-enrolment: a linked provider never replaces the old password, also not together with the password of another account; people with a provider go to a review", async () => {
  const thief = await f.person("ownaccount");
  const linked = await f.person("haslink"); await f.member(linked, A, "member"); await linkProvider(linked, "ext-has"); await f.see(linked); await dropFactors(linked);
  const mails = f.smtp.mails.length; assert.equal(await reenrol(linked), "review"); await sleep(800); assert.equal(f.smtp.mails.length, mails);
  // The link appears later; the two checks are tested one by one.
  const p = await f.person("latelink"); await f.member(p, A, "member"); await f.see(p); await dropFactors(p);
  const secret = await enrol(await started(p)); await linkProvider(p, "ext-late"); await nextPeriod();
  const sync = f.svc.sync as any, real = sync.links; let seen: any;
  const complete = sync.completeReenrolment; sync.completeReenrolment = function (u: string, x: string, t: any) { seen = t; return complete.call(this, u, x, t); };
  sync.links = async () => []; // only the token is left to judge by
  try {
    const r = await changePerson(thief, "ext-late", secret);
    console.log(`password of another account, then the provider: amr ${JSON.stringify(seen.amr)}, identity_provider ${seen.identity_provider}`);
    assert.equal(seen.identity_provider, "local-idp"); assert.equal(r.sid, undefined); assert.match(r.text, /password_required/);
  } finally { sync.links = real; sync.completeReenrolment = complete; }
  const auth = await f.connect("auth"); // the database refuses as well, whatever the caller forgets
  await assert.rejects(auth.query("select sec.open_session('x', $1, $2, 's', now(), 2, '1 hour')", [f.svc.sync.issuer, p.sub]), /re-enrolment not completed/); await auth.end();
  await nextPeriod();
  assert.equal((await trySignIn(p, PW, secret)).sid, undefined, "with a link, a person decides"); assert.ok((await f.blocks(p)).includes("recovery_review"));
});

// Added 17.12.2026. Since 26.8.3 Keycloak itself refuses to change the person in a sign-in that is under way, so the test above
// (unchanged, FAIL on 26.8.3) stops half-way. The tests below check its first part on its own, record the refusal and reach the
// remaining checks another way, so that the known failure hides nothing else. The refusal is the documented change
// "Authentication sessions retain one selected user (CVE-2026-114461)" of the 26.8.3 upgrading guide.
/** Enters a password, then goes to the provider in the same browser flow without starting again. */
async function passwordThenProvider(own: Person, provider: string) {
  const ctx = await f.newCtx(), page = await ctx.newPage();
  await page.goto(`${f.svc.base}/login`); const href = (await page.locator("#social-local-idp").getAttribute("href"))!;
  await submitLogin(page, own.name, PW); await page.waitForSelector("#otp");
  const form = new URL((await page.locator("form").first().getAttribute("action"))!, page.url()), u = new URL(href, page.url());
  u.searchParams.set("session_code", form.searchParams.get("session_code")!); await page.goto(u.href);
  await submitLogin(page, provider, PW); await page.waitForLoadState();
  const hasSession = async () => (await ctx.cookies(f.svc.base)).some((c) => c.name === "sid"); // a boolean: no session id in a failure message
  return { ctx, page, hasSession };
}

test("re-enrolment: a person with a linked provider is sent to a review at the request already, and gets no mail", async () => {
  const p = await f.person("linkfirst"); await f.member(p, A, "member"); await linkProvider(p, "ext-first"); await f.see(p); await dropFactors(p);
  const mails = f.smtp.mails.length; assert.equal(await reenrol(p), "review"); await sleep(800); assert.equal(f.smtp.mails.length, mails);
  assert.ok((await f.blocks(p)).includes("recovery_review"));
});

test("changing to another person in the middle of a sign-in is refused by Keycloak itself (26.8.3; on 26.8.2 it went on to the second factor)", async () => {
  const thief = await f.person("switcher"), victim = await f.person("switched"); await f.member(victim, A, "admin"); await linkProvider(victim, "ext-switch"); await f.see(victim);
  const r = await passwordThenProvider(thief, "ext-switch"), shown = (await text(r.page)).replace(/\s+/g, " ").slice(0, 160);
  console.log("person changed during the sign-in, Keycloak shows:", shown);
  // Keycloak's own refusal, not just the absence of a sign-in: a wrong provider password or a broken fixture must not pass here.
  assert.match(shown, /Unexpected error when authenticating with identity provider/);
  assert.equal(new URL(r.page.url()).pathname, `/realms/${f.REALM}/broker/local-idp/endpoint`, "refused on the way back from the provider");
  // Control: the same provider account alone gets to the second factor, so the provider itself works.
  const ctx = await f.newCtx(), alone = await ctx.newPage();
  await alone.goto(`${f.svc.base}/login`); await alone.click("#social-local-idp"); await submitLogin(alone, "ext-switch", PW);
  await alone.waitForSelector("#otp"); await ctx.close();
  assert.equal(await r.page.locator("#otp").count(), 0, "no second-factor page for the other person");
  assert.doesNotMatch(r.page.url(), /\/callback/); assert.equal(await r.hasSession(), false);
  for (const p of [thief, victim]) assert.equal((await adminJson<unknown[]>(`${users()}/${p.sub}/sessions`)).length, 0, `no Keycloak session of ${p.name}`);
  // The page does not let the thief go on with the half-finished sign-in either: our login starts from the beginning.
  await r.page.goto(`${f.svc.base}/login`); await r.page.waitForSelector("#username"); await r.page.waitForSelector("#password");
  assert.equal(await r.hasSession(), false); await r.ctx.close();
});

test("re-enrolment: another person's password, then 'restart login', then the provider: Keycloak forgets the password and our service asks for the old one", async () => {
  const thief = await f.person("restarter"), p = await f.person("restarted"); await f.member(p, A, "member"); await f.see(p); await dropFactors(p);
  const secret = await enrol(await started(p)); await linkProvider(p, "ext-restart"); await nextPeriod();
  const sync = f.svc.sync as any, real = sync.links, complete = sync.completeReenrolment; let seen: any;
  sync.completeReenrolment = function (u: string, x: string, t: any) { seen = t; return complete.call(this, u, x, t); };
  sync.links = async () => []; // only the token is left to judge by
  const ctx = await f.newCtx(), page = await ctx.newPage();
  try {
    await page.goto(`${f.svc.base}/login`); await submitLogin(page, thief.name, PW); await page.waitForSelector("#otp");
    await page.click("#reset-login"); await page.waitForSelector("#username"); // the refusal above does not cover this way
    await page.click("#social-local-idp"); await submitLogin(page, "ext-restart", PW);
    await page.waitForSelector("#otp"); await page.fill("#otp", totp(secret)); await page.click("#kc-login"); await page.waitForURL(/\/callback/);
    console.log(`restart between two people: amr ${JSON.stringify(seen.amr)}, identity_provider ${seen.identity_provider}`);
    assert.ok(!(seen.amr ?? []).includes("pwd"), "the thief's password is not carried over");
    assert.match(await text(page), /password_required/); assert.equal((await ctx.cookies(f.svc.base)).some((c) => c.name === "sid"), false);
  } finally { sync.links = real; sync.completeReenrolment = complete; await ctx.close(); }
});

test("re-enrolment: the person's own password followed by their own provider is not accepted as the old password; the database refuses too; a person with a link goes to a review", async () => {
  const p = await f.person("ownlink"); await f.member(p, A, "member"); await f.see(p); await dropFactors(p);
  const secret = await enrol(await started(p)); await linkProvider(p, "ext-own"); await nextPeriod();
  const sync = f.svc.sync as any, real = sync.links, complete = sync.completeReenrolment; let seen: any;
  sync.completeReenrolment = function (u: string, x: string, t: any) { seen = t; return complete.call(this, u, x, t); };
  sync.links = async () => []; // only the token is left to judge by
  try {
    const r = await passwordThenProvider(p, "ext-own");
    await r.page.waitForSelector("#otp"); await r.page.fill("#otp", totp(secret)); await r.page.click("#kc-login"); await r.page.waitForURL(/\/callback/);
    console.log(`own password, then own provider: amr ${JSON.stringify(seen.amr)}, identity_provider ${seen.identity_provider}`);
    assert.ok(seen.amr.includes("pwd"), "the token claims a password, so only identity_provider tells the difference");
    assert.equal(seen.identity_provider, "local-idp"); assert.equal(await r.hasSession(), false); assert.match(await text(r.page), /password_required/);
    await r.ctx.close();
  } finally { sync.links = real; sync.completeReenrolment = complete; }
  const auth = await f.connect("auth");
  await assert.rejects(auth.query("select sec.open_session('x', $1, $2, 's', now(), 2, '1 hour')", [f.svc.sync.issuer, p.sub]), /re-enrolment not completed/); await auth.end();
  await nextPeriod();
  assert.equal((await trySignIn(p, PW, secret)).sid, undefined, "with a link, a person decides"); assert.ok((await f.blocks(p)).includes("recovery_review"));
});

test("re-enrolment: a reset page that was opened before there was a factor and is sent afterwards does not count as proven", async () => {
  const p = await f.person("latereset"); await f.member(p, A, "admin"); await f.see(p); await dropFactors(p);
  const link = await started(p), ctx = await f.newCtx(), page = await ctx.newPage(), from = f.smtp.mails.length;
  await page.goto(authRequest(f.REALM, "web", { acr_values: "g2" }).url); await page.click("a[href*='reset-credentials']"); await page.fill("#username", p.name); await submit(page);
  await page.goto(linkIn((await f.waitMail(from, p.name)).text)!); await page.waitForSelector("#password-new");
  const secret = await enrol(link); await nextPeriod();
  assert.ok((await trySignIn(p, PW, secret)).sid);
  await page.fill("#password-new", THIEF_PW); await page.fill("#password-confirm", THIEF_PW); await submit(page); await ctx.close();
  await f.svc.sync.runFresh();
  assert.ok((await f.blocks(p)).includes("recovery_review")); assert.equal((await f.ownerDb.query("select password_unproven u from sec.credential_state where subject = $1", [p.sub])).rows[0].u, true);
});

// --- second review: approvals, first sight, order, several instances, no answer ---------------------------------------------------

test("an approval is checked live however its id is written, and the database itself refuses when the people are not confirmed", async () => {
  const x = await f.person("upreq"), y = await f.person("upapp"), job = await apiKey(null); await f.member(x, A, "owner"); await f.member(y, A, "admin");
  const sx = await f.signIn(x), sy = await f.signIn(y);
  const approve = async (value: string) => { const id = (await f.post(`/api/b/${A}/approvals`, sx.cookie, { value })).body.id as string; assert.equal((await f.post(`/api/b/${A}/approvals`, sy.cookie, { decide: id, approve: true })).status, 200); return id; };
  const run = (approval: unknown, value: string) => f.call("/api/key/setting/execute", job, { method: "POST", body: JSON.stringify({ approval, value }) });
  const first = await approve("u1");
  f.svc.sync.partitioned = true;
  try {
    for (const id of [first, first.toUpperCase()]) assert.equal((await run(id, "u1")).status, 503, id);
    for (const id of [`{${first}}`, first.replace(/-/g, ""), ` ${first}`, null, 5, [first]]) assert.equal((await run(id, "u1")).status, 409, String(id));
    await f.ownerDb.query("update sec.idp_sync set last_ok = now() - interval '1 hour'");
    const c = await f.connect("app"), [id, secret] = job["x-api-key"].split(".");
    await c.query("begin"); await c.query("select sec.enter_business_by_key($1, $2)", [id, createHash("sha256").update(secret).digest("hex")]);
    await assert.rejects(c.query("select sec.execute_change_setting($1, $2)", [first, JSON.stringify({ value: "u1" })]), /not confirmed recently/); await c.end();
  } finally { f.svc.sync.partitioned = false; await f.svc.sync.runFresh(); }
  const pending = (await f.post(`/api/b/${A}/approvals`, sx.cookie, { value: "u2" })).body.id;
  assert.equal((await run(pending, "u2")).status, 409, "still pending");
  assert.equal((await f.call("/api/key/setting/execute", { "x-api-key": "no.key" }, { method: "POST", body: JSON.stringify({ approval: first, value: "u1" }) })).status, 401, "nothing is said to a caller without a key");
  assert.equal((await run(first.toUpperCase(), "u1")).status, 200);
  await sx.ctx.close(); await sy.ctx.close();
});

test("a password set by an administrator just before the first sight counts in both session modes; a failure in the middle of the first sight loses nothing", async () => {
  const p = await f.person("fresh1", { fresh: true }), q = await f.person("fresh2", { fresh: true }), v = await f.person("fresh3", { fresh: true }); for (const x of [p, q, v]) await f.member(x, A, "admin");
  await sleep(1100);
  const s = await f.signIn(p); assert.equal((await exportAs(s.cookie)).body.error, "waiting_period"); assert.equal(await count(p, "password_changed"), 1); await s.ctx.close();
  const t = await f.tokens(q); f.svc.state.mode = "introspection";
  try { const r = await f.call(`/api/b/${A}/export`, { authorization: `Bearer ${t.access_token}` }); assert.equal(r.body.error, "waiting_period", JSON.stringify(r.body)); } finally { f.svc.state.mode = "server-session"; }
  const sync = f.svc.sync as any, real = sync.endIdpSessions;
  sync.endIdpSessions = async () => { sync.endIdpSessions = real; throw new Error("injected"); };
  await assert.rejects(f.see(v), /injected/); await f.see(v); await f.see(v);
  assert.equal(await count(v, "password_changed"), 1);
});

test("two comparisons of one person at the same time: the slower one does not act on its older view", async () => {
  const p = await f.person("overtaken"); await f.member(p, A, "member");
  const s = await f.signIn(p), from = f.smtp.mails.length;
  await admin(`${users()}/${p.sub}/execute-actions-email?client_id=web&redirect_uri=${encodeURIComponent("http://localhost:3998/cb")}`, { method: "PUT", body: JSON.stringify(["CONFIGURE_TOTP"]) });
  const page = await openEnrolment(linkIn((await f.waitMail(from, p.name)).text)!);
  const sync = f.svc.sync as any, real = sync.credentials.bind(sync);
  let release!: () => void, reached!: () => void; const gate = new Promise<void>((r) => { release = r; }), there = new Promise<void>((r) => { reached = r; });
  sync.credentials = async (x: string) => { const old = await real(x); sync.credentials = real; reached(); await gate; return old; };
  const slow = f.see(p); await there; // has read the state without the new factor
  await page.send();
  const quick = f.see(p); await sleep(700); release(); await Promise.all([slow, quick]); await f.see(p);
  assert.equal(await count(p, "authenticator_added:otp"), 1); assert.equal(await count(p, "authenticator_removed:otp"), 0);
  assert.equal((await f.orders(s.cookie)).status, 200, "the session was not ended by a removal that never happened");
  await page.ctx.close(); await s.ctx.close();
});

test("a person disabled while a slower comparison still holds the answer 'enabled' stays disabled", async () => {
  const p = await f.person("staleenabled"); await f.member(p, A, "member"); await f.see(p);
  const sync = f.svc.sync as any, real = sync.api;
  let release!: () => void, reached!: () => void; const gate = new Promise<void>((r) => { release = r; }), there = new Promise<void>((r) => { reached = r; });
  sync.api = async function (path: string, init?: RequestInit) { const old = await real.call(sync, path, init); if (path === `/users/${p.sub}`) { sync.api = real; reached(); await gate; } return old; };
  const slow = f.see(p); await there;
  await setEnabled(p, false); const quick = f.see(p); await sleep(700); release(); await Promise.all([slow, quick]);
  assert.deepEqual(await f.blocks(p), [`idp_disabled:${f.svc.sync.issuer}`]);
});

test("a password set by a reset without a factor counts as proven only if it was entered later, with a margin, together with a factor", async () => {
  const p = await f.person("proof"), iat = Math.floor(Date.now() / 1000); await f.see(p);
  const after = async (created: number, token: object) => { await f.ownerDb.query("update sec.credential_state set password_unproven = true, password_created = $2 where subject = $1", [p.sub, created]); await f.svc.sync.passwordProven(p.sub, token); return (await f.ownerDb.query("select password_unproven u from sec.credential_state where subject = $1", [p.sub])).rows[0].u; };
  assert.equal(await after((iat - 100) * 1000, { amr: ["pwd", "otp"], iat }), true, "may have been set after the password was entered");
  assert.equal(await after((iat - 400) * 1000, { amr: ["otp"], iat }), true, "no password in this sign-in");
  assert.equal(await after((iat - 400) * 1000, { amr: ["pwd"], iat }), false);
});

test("two instances: what one confirms, completes or has no factor for says nothing about the other", async () => {
  const p = await f.person("bothidp"); await f.member(p, A, "member"); const key = await apiKey(p.user), s = await f.signIn(p), other = "http://other.example.test/realms/third", own = f.svc.sync.issuer;
  const pool = new pg.Pool({ connectionString: f.dbUrl("auth"), max: 3 }), locks = new pg.Pool({ connectionString: f.dbUrl("auth"), max: 3 });
  const second = new IdpSync({ db: pool, locks, runLocks: locks, kc: new URL(own).origin, realm: f.REALM, client: f.identityClient }); (second as any).issuer = other;
  try {
    await f.ownerDb.query("insert into core.identity_link (issuer, subject, user_id) values ($1, $2, $3)", [other, p.sub, p.user]);
    await second.runOnce(); assert.equal((await f.call("/api/key/orders", key)).status, 200);
    await f.ownerDb.query("insert into sec.identity_state (issuer, user_id, unconfirmed_since) values ($1, $2, now() - interval '1 hour')", [own, p.user]);
    await second.reconcileUser(p.user, p.sub);
    assert.equal((await f.orders(s.cookie)).body.error, "identity_state_not_confirmed", "the other instance does not confirm for this one");
    assert.equal((await f.call("/api/key/orders", key)).body.error, "identity_state_not_confirmed", "nor for the personal key");
    await f.ownerDb.query("update sec.identity_state set unconfirmed_since = null where issuer = $1", [own]);
    await f.ownerDb.query("insert into sec.identity_state (issuer, user_id, unconfirmed_since) values ($1, $2, now() - interval '1 hour') on conflict (issuer, user_id) do update set unconfirmed_since = excluded.unconfirmed_since", [other, p.user]);
    assert.equal((await f.orders(s.cookie)).status, 200, "a session depends on its own instance only");
    assert.equal((await f.call("/api/key/orders", key)).body.error, "identity_state_not_confirmed", "a personal key on all");
    await f.ownerDb.query("update sec.identity_state set unconfirmed_since = null, reenrol_started = now(), reenrol_until = now() + interval '1 hour' where issuer = $1 and user_id = $2", [other, p.user]);
    await f.ownerDb.query("insert into sec.identity_state (issuer, user_id, reenrol_started, reenrol_until) values ($1, $2, now(), now() + interval '1 hour') on conflict (issuer, user_id) do update set reenrol_started = excluded.reenrol_started, reenrol_until = excluded.reenrol_until, unconfirmed_since = null", [other, p.user]);
    await f.see(p); await f.see(p);
    const again = await f.signIn(p); await again.ctx.close();
    assert.equal((await f.ownerDb.query("select reenrol_done d from sec.identity_state where issuer = $1 and user_id = $2", [other, p.user])).rows[0].d, false, "a sign-in here does not complete the re-enrolment there");
    await second.block(p.user, `no_strong_authenticator:${other}`); await f.see(p);
    assert.deepEqual(await f.blocks(p), [`no_strong_authenticator:${other}`], "this instance does not lift the other one's reason");
  } finally { await f.ownerDb.query("delete from sec.idp_sync where issuer = $1", [other]); await pool.end(); await locks.end(); await s.ctx.close(); }
});

test("a person whose calls get no answer holds back nobody else, neither in the run nor at sign-in; with no answer for anybody the run fails", async () => {
  const p = await f.person("silent"), q = await f.person("talking"); for (const x of [p, q]) await f.member(x, A, "member");
  const sp = await f.signIn(p), sq = await f.signIn(q);
  f.svc.sync.silentFor = new RegExp(`/users/${p.sub}`);
  try {
    await f.svc.sync.runFresh(); assert.match(f.svc.sync.lastError!, /held back/);
    assert.equal((await f.orders(sq.cookie)).status, 200);
    const again = await f.signIn(q); await again.ctx.close();
    f.svc.sync.silentFor = /./; await assert.rejects(f.svc.sync.runFresh());
    // The same in the middle of a run: nobody may be confirmed by it.
    const lease = async () => (await f.ownerDb.query("select last_ok::text t from sec.idp_sync where issuer = $1", [f.svc.sync.issuer])).rows[0].t, before = await lease();
    f.svc.sync.silentFor = null; let release!: () => void; f.svc.sync.pauseInRun = new Promise((x) => { release = x; });
    const run = f.svc.sync.runFresh(); await sleep(500); f.svc.sync.silentFor = /./; f.svc.sync.pauseInRun = null; release();
    await assert.rejects(run); assert.equal(await lease(), before);
  } finally { f.svc.sync.silentFor = null; await f.svc.sync.runFresh(); }
  await sp.ctx.close(); await sq.ctx.close();
});

test("work that waits for one person holds one connection, so the comparison of another person does not wait", async () => {
  const p = await f.person("holder"), q = await f.person("free"); await f.see(p); await f.see(q);
  const other = await f.connect("owner");
  await other.query("begin"); await other.query("select pg_advisory_xact_lock(hashtextextended($1, 2))", [p.user]);
  const waiting = Array.from({ length: 12 }, () => f.svc.sync.completeReenrolment(p.user, p.sub, {})); await sleep(500);
  const t = Date.now(); await f.see(q); const ms = Date.now() - t;
  await other.query("rollback"); await other.end();
  assert.ok((await Promise.all(waiting)).every((x) => x === "none")); assert.ok(ms < 2000, `${ms} ms`);
});

test("several hundred simultaneous sensitive requests of one person: others keep working, sign-in and the run succeed", async () => {
  const p = await f.person("flooder"), q = await f.person("calm"); for (const x of [p, q]) await f.member(x, A, "admin");
  const sp = await f.signIn(p), sq = await f.signIn(q);
  let stop = false, sent = 0; const seen: Record<string, number> = {};
  const flood = Array.from({ length: 400 }, async () => { while (!stop) { const r = await exportAs(sp.cookie).catch(() => null); sent++; const k = r ? `${r.status} ${r.body?.error ?? ""}`.trim() : "cut"; seen[k] = (seen[k] ?? 0) + 1; } });
  await sleep(3000);
  try {
    const t0 = Date.now(); assert.equal((await exportAs(sq.cookie)).status, 200); const t1 = Date.now();
    await f.svc.sync.runFresh(); const t2 = Date.now(); assert.equal(f.svc.sync.lastError, null);
    const again = await f.signIn(q); await again.ctx.close();
    console.log(`400 parallel senders, ${sent} requests ${JSON.stringify(seen)}; another person's export ${t1 - t0} ms; run ${t2 - t1} ms`);
    assert.ok(t1 - t0 < 3000 && t2 - t1 < 8000);
  } finally { stop = true; await Promise.all(flood); }
  await sp.ctx.close(); await sq.ctx.close();
});

test("the passkey on the password form stays off, because Keycloak would report a password that nobody entered; a changed setting is found", async () => {
  const offered = async () => { const ctx = await f.newCtx(), page = await ctx.newPage(); await page.goto(`${f.svc.base}/login`); await page.waitForSelector("#username"); const n = await page.locator("#authenticateWebAuthnButton, #webauth").count(); await ctx.close(); return n > 0; };
  const set = async (on: boolean) => { const all = await adminJson<object>(`/${f.REALM}`); await adminJson(`/${f.REALM}`, { method: "PUT", body: JSON.stringify({ ...all, webAuthnPolicyPasswordlessPasskeysEnabled: on }) }); };
  assert.deepEqual(await configurationProblems(f.REALM), []); assert.equal(await offered(), false);
  try {
    await set(true);
    assert.deepEqual(await configurationProblems(f.REALM), ["webAuthnPolicyPasswordlessPasskeysEnabled"]); assert.equal(await offered(), true, "the setting really has this effect");
  } finally { await set(false); }
  assert.deepEqual(await configurationProblems(f.REALM), []);
});

// --- smaller findings ---------------------------------------------------------------------------------------------------------------

test("an account that requires a passkey opens no session with a TOTP; offline tokens are not given", async () => {
  const p = await f.person("needskey"); await f.member(p, A, "member");
  await f.ownerDb.query("update core.app_user set required_level = 3 where id = $1", [p.user]);
  const s = await f.signIn(p, { expect: /passkey_required/ }); await s.ctx.close();
  const q = await f.person("offline"), ctx = await f.newCtx(), page = await ctx.newPage(), req = authRequest(f.REALM, "web", { acr_values: "g2", scope: "openid offline_access" });
  await page.goto(req.url); await submitLogin(page, q.name, PW); await f.fillOtp(page, q);
  const cb = await waitCallback(req.state, 4000).catch(() => null);
  console.log(`request for an offline token -> ${cb ? cb.searchParams.get("error") ?? "code given" : (await text(page)).slice(0, 100)}`);
  if (cb?.searchParams.get("code")) {
    const { exchange } = await import("./kc-lib.ts"), t = await exchange(f.REALM, f.web, cb.searchParams.get("code")!, req.verifier);
    const payload = t.json.refresh_token ? JSON.parse(Buffer.from(t.json.refresh_token.split(".")[1], "base64url").toString()) : null;
    assert.notEqual(payload?.typ, "Offline", JSON.stringify(t.json.error));
  }
  await ctx.close();
});

test("an approver who is being removed: an execution that starts after the removal waits for it and is refused", async () => {
  const x = await f.person("reqx"), y = await f.person("appry"); await f.member(x, A, "admin"); await f.member(y, A, "admin");
  const sx = await f.signIn(x), sy = await f.signIn(y);
  const id = (await f.post(`/api/b/${A}/approvals`, sx.cookie, { value: "late" })).body.id as string;
  assert.equal((await f.post(`/api/b/${A}/approvals`, sy.cookie, { decide: id, approve: true })).status, 200);
  const c = await f.connect("owner");
  await c.query("begin"); await c.query("update core.membership set active = false where user_id = $1 and business_id = $2", [y.user, A]);
  let done = false;
  const run = f.post(`/api/b/${A}/setting/execute`, sx.cookie, { approval: id, value: "late" }).then((r) => { done = true; return r; });
  await sleep(1500);
  assert.equal(done, false, "the execution waits for the open removal");
  await c.query("commit"); await c.end();
  assert.ok([403, 409].includes((await run).status));
  assert.notEqual((await f.call(`/api/b/${A}/setting`, { cookie: sx.cookie })).body.value, "late");
  await sx.ctx.close(); await sy.ctx.close();
});
