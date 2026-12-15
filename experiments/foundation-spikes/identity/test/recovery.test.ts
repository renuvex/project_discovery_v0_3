// Factors and recovery in the integrated system (Keycloak with the mandatory configuration + our service + PostgreSQL):
// K2 (throttling of codes), K3 (first enrolment), K4 (last strong authenticator), K5 (recovery).
// Synthetic data; passkeys use Chrome's virtual authenticator (no evidence about real devices).
// Run: node --env-file=../.env --test --test-force-exit --test-concurrency=1 test/recovery.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import type { BrowserContext, Page } from "playwright-core";
import { KC, admin, adminJson, authRequest, linkIn, submitLogin, tokenRequest, totp, virtualAuthenticator, waitCallback } from "./kc-lib.ts";
import { PW, setup, sleep, text, type Fixture, type Person } from "./integrated-lib.ts";

const NEW_PW = "a-brand-new-long-passphrase-77";
let f: Fixture, A: string;
before(async () => { f = await setup({ syncEveryMs: 1000 }); A = f.A; });
after(async () => { await f?.close(); });

const refresh = (token: string) => tokenRequest(f.REALM, { grant_type: "refresh_token", refresh_token: token, client_id: "web", client_secret: f.web.secret });
const submit = async (page: Page) => { await page.locator("button[type=submit], input[type=submit]").first().click(); await page.waitForLoadState(); };
const setNewPassword = async (page: Page, value: string) => { await page.fill("#password-new", value); await page.fill("#password-confirm", value); await submit(page); };

/** Adds a passkey in the signed-in browser (application-initiated action). */
async function addPasskey(p: Person, ctx: BrowserContext): Promise<Page> {
  const page = await ctx.newPage();
  page.on("dialog", (d) => void d.accept(`key-${randomBytes(2).toString("hex")}`));
  await virtualAuthenticator(page, true);
  const req = authRequest(f.REALM, "web", { acr_values: "g2", kc_action: "webauthn-register-passwordless" });
  await page.goto(req.url);
  await page.waitForSelector("#registerWebAuthn, #otp", { timeout: 10000 });
  if (await page.locator("#otp").count()) await f.fillOtp(page, p);
  await page.click("#registerWebAuthn");
  assert.ok((await waitCallback(req.state)).searchParams.get("code"));
  return page;
}
/** Requests a reset e-mail for this person and returns the link from the mail. */
async function resetLink(p: Person, ctx: BrowserContext): Promise<{ page: Page; link: string; formUrl: string }> {
  const page = await ctx.newPage(), from = f.smtp.mails.length;
  await page.goto(authRequest(f.REALM, "web", { acr_values: "g2" }).url);
  await page.click("a[href*='reset-credentials']");
  await page.fill("#username", p.name);
  const formUrl = (await page.locator("form").first().getAttribute("action")) ?? page.url();
  await submit(page);
  return { page, link: linkIn((await f.waitMail(from, p.name)).text)!, formUrl };
}

// --- K3 / K2 ------------------------------------------------------------------------------------------------------

test("K3 first enrolment: no access before it, only through our e-mailed single-use link, notified; a password alone can never enrol", async () => {
  const p = await f.person("newbie", { factor: "none" });
  await f.member(p, A, "member");
  for (const extra of [{ acr_values: "g2" }, { acr_values: "g1" }, { acr_values: "g1", kc_action: "CONFIGURE_TOTP" }, { kc_action: "CONFIGURE_TOTP" }, { acr_values: "g1", kc_action: "webauthn-register-passwordless" }] as Array<Record<string, string>>) {
    const ctx = await f.newCtx(), page = await ctx.newPage(), req = authRequest(f.REALM, "web", extra);
    await page.goto(req.url); await submitLogin(page, p.name, PW);
    assert.equal(await waitCallback(req.state, 700).then(() => "code", () => "none"), "none", JSON.stringify(extra));
    assert.equal(await page.locator("#kc-totp-secret-key, #mode-manual, #registerWebAuthn").count(), 0, `no enrolment form: ${JSON.stringify(extra)}`);
    await ctx.close();
  }
  for (const client of ["account", "security-admin-console", "account-console"]) { // Keycloak's own clients are no way round
    const ctx = await f.newCtx(), page = await ctx.newPage();
    const back = client === "security-admin-console" ? `${KC}/admin/${f.REALM}/console/` : `${KC}/realms/${f.REALM}/account/`;
    await page.goto(`${KC}/realms/${f.REALM}/protocol/openid-connect/auth?client_id=${client}&response_type=code&scope=openid&acr_values=g1&kc_action=CONFIGURE_TOTP&redirect_uri=${encodeURIComponent(back)}&code_challenge=${"a".repeat(43)}&code_challenge_method=S256`);
    assert.equal(await page.locator("#username").count(), 0, `${client}: no sign-in form`);
    await ctx.close();
  }
  assert.notEqual((await tokenRequest(f.REALM, { grant_type: "password", client_id: "admin-cli", username: p.name, password: PW })).status, 200, "no password grant");
  // Our service starts the enrolment: a mail to the verified address, then the factor is set up on that link.
  const from = f.smtp.mails.length;
  assert.equal((await admin(`/${f.REALM}/users/${p.sub}/execute-actions-email?client_id=web&redirect_uri=${encodeURIComponent("http://localhost:3998/cb")}`, { method: "PUT", body: JSON.stringify(["CONFIGURE_TOTP"]) })).status, 204);
  const link = linkIn((await f.waitMail(from, p.name)).text)!;
  const ctx = await f.newCtx(), page = await ctx.newPage();
  try {
    await page.goto(link);
    await page.locator("#kc-info-message a").first().click();
    await page.click("#mode-manual");
    p.secret = (await page.locator("#kc-totp-secret-key").innerText()).replace(/\s+/g, "");
    await page.fill("#totp", totp(p.secret)); await page.click("#saveTOTPBtn");
    await page.waitForSelector("text=/has been updated/i");
    const again = await ctx.newPage(); await again.goto(link);
    assert.equal(await again.locator("#mode-manual").count(), 0, "the enrolment link works once");
  } finally { await ctx.close(); }
  await f.waitMail(from + 1, p.name); // Keycloak's own notice
  await f.until("message", async () => (await f.messages(p)).includes("authenticator_added:otp"));
  // The new factor works for reading; sensitive operations wait (the person already belongs to a business).
  const c2 = await f.newCtx(), pg = await c2.newPage();
  try {
    await sleep((30 - (Date.now() / 1000) % 30) * 1000 + 500); // the enrolment code cannot be used again
    await pg.goto(`${f.svc.base}/login`); await submitLogin(pg, p.name, PW);
    await pg.fill("#otp", totp(p.secret)); await pg.click("#kc-login"); await pg.waitForURL(/callback/);
    const cookie = await f.sidOf(c2);
    assert.equal((await f.orders(cookie)).status, 200);
    const ex = await f.call(`/api/b/${A}/export`, { cookie });
    assert.deepEqual([ex.status, ex.body.error], [403, "waiting_period"]);
  } finally { await c2.close(); }
});

test("K2 wrong second-factor codes are throttled like wrong passwords; a leaked password is refused in the browser form too", async () => {
  const p = await f.person("guess"), ctx = await f.newCtx(), page = await ctx.newPage();
  try {
    await page.goto(authRequest(f.REALM, "web", { acr_values: "g2" }).url); await submitLogin(page, p.name, PW);
    for (let i = 0; i < 5 && await page.locator("#otp").count(); i++) { await page.fill("#otp", "000000"); await page.click("#kc-login"); await page.waitForLoadState(); }
    const st = await adminJson(`/${f.REALM}/attack-detection/brute-force/users/${p.sub}`);
    assert.equal(st.disabled, true, JSON.stringify(st));
  } finally { await ctx.close(); }
  const q = await f.person("leaky"), c2 = await f.newCtx();
  try {
    const { page: pg, link } = await resetLink(q, c2);
    await pg.goto(link); await f.fillOtp(pg, q);
    await setNewPassword(pg, "correct-horse-battery-staple-leaked");
    assert.ok(await pg.locator("#password-new").count(), `still asking: ${(await text(pg)).slice(0, 120)}`);
  } finally { await c2.close(); }
});

// --- K5 -----------------------------------------------------------------------------------------------------------

test("K5 the mail holder alone gets nowhere: no password form without the link (class of CVE-2026-18963) or without the existing factor", async () => {
  const p = await f.person("mailonly"), ctx = await f.newCtx();
  try {
    const { page, link, formUrl } = await resetLink(p, ctx);
    // Without opening the link: every later step of the flow is tried directly in the browser that requested the reset.
    const q = new URL(formUrl, KC), common = ["client_id", "tab_id", "client_data", "session_code"].filter((k) => q.searchParams.has(k)).map((k) => `${k}=${encodeURIComponent(q.searchParams.get(k)!)}`).join("&");
    assert.ok(q.searchParams.has("tab_id"), "the form address carries the browser tab");
    const ex = await adminJson<any[]>(`/${f.REALM}/authentication/flows/g-reset/executions`);
    for (const target of [...ex.map((e) => `reset-credentials?execution=${e.id}&${common}`), `reset-credentials?${common}`, `required-action?execution=UPDATE_PASSWORD&${common}`, `authenticate?${common}`]) {
      await page.goto(`${KC}/realms/${f.REALM}/login-actions/${target}`);
      assert.equal(await page.locator("#password-new").count(), 0, `no password form at ${target.slice(0, 60)}`);
    }
    for (const e of ex) { // the same with form posts for every step, with the fields of the later steps
      const r = await page.request.post(`${KC}/realms/${f.REALM}/login-actions/reset-credentials?execution=${e.id}&${common}`, { form: { username: p.name, "password-new": NEW_PW, "password-confirm": NEW_PW } });
      assert.ok(!/password-new/.test(await r.text()));
    }
    // With the link but without the factor: the existing code is asked, nothing can be enrolled or skipped.
    await page.goto(link);
    await page.waitForSelector("#otp");
    assert.equal(await page.locator("#password-new, #mode-manual").count(), 0);
    await page.fill("#otp", "123456"); await page.click("#kc-login"); await page.waitForLoadState();
    assert.equal(await page.locator("#password-new").count(), 0);
  } finally { await ctx.close(); }
  const s = await f.signIn(p); await s.ctx.close(); // the old password still works: nothing changed
  assert.equal((await f.strong(p)).length, 1);
});

test("K5 recovery always ends every earlier session (box not ticked): our session, refresh token, silent sign-in; no automatic sign-in; notice and waiting period", async () => {
  const p = await f.person("recover"); await f.member(p, A, "admin");
  const old = await f.signIn(p), tok = await f.tokens(p);
  assert.equal((await f.orders(old.cookie)).status, 200);
  const factors = (await f.strong(p)).map((c) => c.id), from = f.smtp.mails.length, ctx = await f.newCtx();
  let changedAt = 0;
  try {
    const { page, link } = await resetLink(p, ctx);
    await page.goto(link); await f.fillOtp(page, p);
    const box = page.locator("#logout-sessions");
    if (await box.count()) assert.equal(await box.isChecked(), false, "the person leaves the box alone");
    changedAt = Date.now();
    await setNewPassword(page, NEW_PW);
    const silent = await ctx.newPage(); await silent.goto(`${f.svc.base}/login`);
    assert.ok(await silent.locator("#password").count(), "recovery does not sign in by itself");
    await page.goto(link);
    assert.equal(await page.locator("#otp, #password-new").count(), 0, "the link works once");
  } finally { await ctx.close(); }
  await f.until("old session refused", async () => (await f.orders(old.cookie)).status === 401);
  console.log(`recovery submitted -> old server session seen refused after ${Date.now() - changedAt} ms (synchroniser every 1000 ms)`);
  await f.until("refresh token refused", async () => (await refresh(tok.refresh_token)).status === 400);
  const intro = await (await fetch(`${KC}/realms/${f.REALM}/protocol/openid-connect/token/introspect`, { method: "POST", body: new URLSearchParams({ token: tok.access_token, client_id: "web", client_secret: f.web.secret }) })).json() as any;
  assert.equal(intro.active, false, "bearer token refused by introspection");
  const again = await old.ctx.newPage(); await again.goto(`${f.svc.base}/login`);
  assert.ok(await again.locator("#password").count(), "the old browser must sign in again");
  await old.ctx.close();
  assert.deepEqual((await f.strong(p)).map((c) => c.id), factors, "the existing factor is kept");
  await f.until("message", async () => (await f.messages(p)).includes("password_changed"));
  assert.ok(f.smtp.mails.slice(from).filter((m) => m.to.join().includes(p.name)).length >= 2, "reset mail and change notice");
  const s = await f.signIn(p, { password: NEW_PW });
  try {
    assert.equal((await f.orders(s.cookie)).status, 200);
    assert.equal((await f.call(`/api/b/${A}/export`, { cookie: s.cookie })).body.error, "waiting_period");
    assert.equal((await f.post(`/api/b/${A}/approvals`, s.cookie, { value: "x" })).body.error, "waiting_period");
  } finally { await s.ctx.close(); }
});

test("K5 under concurrency: refresh, requests and silent sign-ins from the old browser during the recovery leave no usable old session", async () => {
  const p = await f.person("race"); await f.member(p, A, "member");
  const old = await f.signIn(p), tok = await f.tokens(p), ctx = await f.newCtx(), seen = new Set<string>([old.cookie]);
  try {
    const { page, link } = await resetLink(p, ctx);
    await page.goto(link); await f.fillOtp(page, p);
    let token = tok.refresh_token as string, stop = false, silent = 0, refreshed = 0;
    const noise = [
      (async () => { while (!stop) { const r = await refresh(token); if (r.status === 200) { token = r.json.refresh_token; refreshed++; } await sleep(20); } })(),
      (async () => { while (!stop) { await f.orders(old.cookie); await sleep(10); } })(),
      (async () => { while (!stop) { const x = await old.ctx.newPage(); await x.goto(`${f.svc.base}/login`).catch(() => {}); if (/signedIn/.test(await x.locator("body").innerText().catch(() => ""))) { silent++; seen.add(await f.sidOf(old.ctx)); } await x.close(); } })(),
    ];
    await sleep(500);
    await setNewPassword(page, NEW_PW);
    await sleep(2500); stop = true; await Promise.all(noise);
    await f.svc.sync.runOnce();
    console.log(`around the recovery the old devices made ${refreshed} refreshes and ${silent} silent sign-ins; everything is checked afterwards`);
    assert.ok(refreshed > 0 && silent > 0, "the race was really exercised");
    for (const c of seen) assert.equal((await f.orders(c)).status, 401);
    assert.equal((await refresh(token)).status, 400);
    assert.equal((await f.ownerDb.query("select count(*)::int n from sec.session where user_id = $1 and revoked_at is null", [p.user])).rows[0].n, 0);
  } finally { await ctx.close(); await old.ctx.close(); }
});

test("K5 interrupted recovery changes nothing; a failing component delays but never loses the revocation", async () => {
  const p = await f.person("broken"); await f.member(p, A, "member");
  const s = await f.signIn(p), c1 = await f.newCtx(), c2 = await f.newCtx();
  try {
    const first = await resetLink(p, c1);
    await first.page.goto(first.link); await f.fillOtp(first.page, p);
    await first.page.waitForSelector("#password-new"); // abandoned here
    await f.svc.sync.runOnce();
    assert.equal((await f.orders(s.cookie)).status, 200, "abandoned recovery: sessions continue");
    const second = await resetLink(p, c2);
    await second.page.goto(second.link); await f.fillOtp(second.page, p);
    f.svc.sync.failOnce = /DELETE .*\/sessions\//; // Keycloak fails while its sessions are being ended
    await setNewPassword(second.page, NEW_PW);
    await f.until("failure hit", async () => f.svc.sync.failOnce === null);
    assert.equal((await f.orders(s.cookie)).status, 401, "our own session had already ended before the failure");
    await f.until("retried", async () => (await adminJson<any[]>(`/${f.REALM}/users/${p.sub}/sessions`)).length === 0);
    await f.until("message after the retry", async () => (await f.messages(p)).includes("password_changed"));
    assert.equal((await f.messages(p)).filter((m) => m === "password_changed").length, 1, "requested once");
    // The abandoned page had passed the link and the factor before the other recovery finished. Recorded either way.
    await setNewPassword(first.page, "another-long-passphrase-number-13");
    const late = await f.newCtx(), lp = await late.newPage();
    await lp.goto(authRequest(f.REALM, "web", { acr_values: "g2" }).url); await submitLogin(lp, p.name, "another-long-passphrase-number-13");
    const accepted = await lp.locator("#otp").count() > 0; await late.close();
    console.log(`a recovery page opened earlier (link and factor already checked) could still set a password afterwards: ${accepted}`);
  } finally { await s.ctx.close(); await c1.close(); await c2.close(); }
});

test("K5 an account with only a passkey: the mail holder can set a password but cannot sign in or add a factor", async () => {
  const p = await f.person("keyonly"), s = await f.signIn(p);
  await addPasskey(p, s.ctx); await s.ctx.close();
  const otp = (await f.creds(p)).find((c) => c.type === "otp");
  assert.equal((await admin(`/${f.REALM}/users/${p.sub}/credentials/${otp.id}`, { method: "DELETE" })).status, 204);
  const ctx = await f.newCtx();
  try {
    const { page, link } = await resetLink(p, ctx);
    await page.goto(link); await page.waitForSelector("#password-new");
    await setNewPassword(page, NEW_PW);
    for (const extra of [{ acr_values: "g2" }, { acr_values: "g1", kc_action: "CONFIGURE_TOTP" }] as Array<Record<string, string>>) {
      const x = await f.newCtx(), pg = await x.newPage(), req = authRequest(f.REALM, "web", extra);
      await pg.goto(req.url); await submitLogin(pg, p.name, NEW_PW);
      assert.equal(await waitCallback(req.state, 1000).then(() => "code", () => "none"), "none");
      assert.equal(await pg.locator("#mode-manual, #kc-totp-secret-key").count(), 0);
      assert.ok(await pg.locator("#authenticateWebAuthnButton").count(), `the passkey is asked: ${(await text(pg)).slice(0, 120)}`);
      await x.close();
    }
  } finally { await ctx.close(); }
});

// --- K4 -----------------------------------------------------------------------------------------------------------

test("K4 our service refuses removing the last strong authenticator (TOTP, or passkey by account policy); a removal ends sessions and is notified", async () => {
  const p = await f.person("keeper"); await f.member(p, A, "member");
  let s = await f.signIn(p);
  const only = (await f.strong(p))[0];
  assert.equal((await f.post(`/me/authenticators/${only.id}/remove`, s.cookie)).body.error, "last_strong_authenticator");
  assert.equal((await f.strong(p)).length, 1);
  const kp = await addPasskey(p, s.ctx);
  await f.until("added", async () => (await f.messages(p)).includes("authenticator_added:webauthn-passwordless"));
  assert.equal((await f.post(`/me/authenticators/${only.id}/remove`, s.cookie)).body.error, "waiting_period", "a fresh change blocks further changes");
  await f.endWait(p);
  // An account that must use passkeys (G3) keeps its last passkey even though a TOTP remains.
  await kp.goto(`${f.svc.base}/login?level=g3`); await kp.waitForTimeout(500);
  if (!/\/callback/.test(kp.url())) await kp.click("#authenticateWebAuthnButton", { timeout: 5000 }).catch(() => {});
  await kp.waitForURL(/\/callback/);
  const g2Only = s.cookie; s.cookie = await f.sidOf(s.ctx);
  await f.ownerDb.query("update core.app_user set required_level = 3 where id = $1", [p.user]);
  assert.equal((await f.orders(g2Only)).status, 401, "raising the requirement applies to open sessions of a lower level");
  assert.equal((await f.orders(s.cookie)).status, 200);
  const passkey = (await f.strong(p)).find((c) => c.type === "webauthn-passwordless");
  assert.equal((await f.post(`/me/authenticators/${passkey.id}/remove`, s.cookie)).body.error, "last_strong_authenticator");
  await f.ownerDb.query("update core.app_user set required_level = 2 where id = $1", [p.user]);
  assert.equal((await f.post(`/me/authenticators/${passkey.id}/remove`, s.cookie)).status, 200, "TOTP remains: allowed for a G2 account");
  assert.equal((await f.orders(s.cookie)).status, 401, "sessions end after a removal");
  assert.ok((await f.messages(p)).includes("authenticator_removed:webauthn-passwordless"));
  await s.ctx.close();
  await f.endWait(p);
  await sleep(1100); // the removal and the next sign-in must not fall into the same second (the safe side is refusal)
  s = await f.signIn(p);
  const pwd = (await f.creds(p)).find((c) => c.type === "password");
  assert.equal((await f.post(`/me/authenticators/${pwd.id}/remove`, s.cookie)).status, 404, "the password is not removable here");
  const q = await f.person("stranger");
  assert.equal((await f.post(`/me/authenticators/${(await f.strong(q))[0].id}/remove`, s.cookie)).status, 404, "another person's factor");
  await s.ctx.close();
});

test("K4 two simultaneous removals of the last two factors: one always remains", async () => {
  for (let i = 0; i < 3; i++) {
    const p = await f.person(`twins${i}`), s1 = await f.signIn(p);
    await addPasskey(p, s1.ctx);
    const s2 = await f.signIn(p);
    await f.svc.sync.runOnce(); await f.endWait(p);
    const [x, y] = await f.strong(p);
    f.svc.state.pauseBeforeRemovalMs = 400; // both requests have checked before either removes, unless they are serialised
    const r = await Promise.all([f.post(`/me/authenticators/${x.id}/remove`, s1.cookie), f.post(`/me/authenticators/${y.id}/remove`, s2.cookie)]);
    assert.equal(r.filter((a) => a.status === 200).length, 1, JSON.stringify(r.map((a) => [a.status, a.body])));
    assert.equal((await f.strong(p)).length, 1);
    f.svc.state.pauseBeforeRemovalMs = 0;
    await s1.ctx.close(); await s2.ctx.close();
  }
});

test("K4 other ways round: account API, initiated action and admin API with the person's token are refused; a removal in the admin console stops the account", async () => {
  const p = await f.person("bypass"); await f.member(p, A, "member");
  const s = await f.signIn(p), tok = await f.tokens(p), id = (await f.strong(p))[0].id;
  const bearer = { authorization: `Bearer ${tok.access_token}`, accept: "application/json" };
  const acc = await fetch(`${KC}/realms/${f.REALM}/account/credentials/${id}`, { method: "DELETE", headers: bearer });
  const adm = await fetch(`${KC}/admin/realms/${f.REALM}/users/${p.sub}/credentials/${id}`, { method: "DELETE", headers: bearer });
  console.log(`with the person's own token: account API delete -> ${acc.status}, admin API delete -> ${adm.status}`);
  assert.ok([401, 403].includes(acc.status) && [401, 403].includes(adm.status));
  const page = await s.ctx.newPage(), req = authRequest(f.REALM, "web", { acr_values: "g2", kc_action: `delete_credential:${id}` });
  await page.goto(req.url);
  const cb = await waitCallback(req.state, 4000).catch(() => null);
  console.log(`kc_action=delete_credential -> ${cb ? `callback, kc_action_status=${cb.searchParams.get("kc_action_status")}` : (await text(page)).slice(0, 80)}`);
  assert.equal(await page.locator("#kc-accept").count(), 0);
  assert.equal((await f.strong(p)).length, 1, "still there");
  // Removal by a Keycloak administrator cannot be prevented from here, but the account stops.
  assert.equal((await admin(`/${f.REALM}/users/${p.sub}/credentials/${id}`, { method: "DELETE" })).status, 204);
  await f.until("account stopped", async () => (await f.orders(s.cookie)).status === 401);
  await f.until("reason", async () => (await f.blocks(p)).join() === `no_strong_authenticator:${f.svc.sync.issuer}`);
  await f.until("message", async () => (await f.messages(p)).includes("strong_authenticator_missing"));
  await s.ctx.close();
});
