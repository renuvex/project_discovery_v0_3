// K11 under lost, late, repeated and forged notifications and an identity-provider outage; K10 (levels) and K10/K12
// (transaction approval, scenario 21) in the integrated system. Synthetic data.
// Run: node --env-file=../.env --test --test-force-exit --test-concurrency=1 test/revocation.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import type { BrowserContext } from "playwright-core";
import { KC, admin, adminJson, authRequest, virtualAuthenticator, waitCallback } from "./kc-lib.ts";
import { setup, sleep, text, type Fixture, type Person } from "./integrated-lib.ts";

let f: Fixture, A: string;
before(async () => { f = await setup({ syncEveryMs: 1000 }); A = f.A; });
after(async () => { await f?.close(); });

async function apiKey(business: string, owner: string | null, service: string | null) {
  const id = randomBytes(6).toString("hex"), secret = randomBytes(24).toString("base64url");
  await f.ownerDb.query("insert into sec.api_key (id, key_hash, owner_id, service_name, business_id) values ($1, $2, $3, $4, $5)", [id, createHash("sha256").update(secret).digest("hex"), owner, service, business]);
  return { "x-api-key": `${id}.${secret}` };
}

test("K11 lost, late, repeated and forged logout notifications; disabling a user at Keycloak", async () => {
  const p = await f.person("notify"); await f.member(p, A, "member");
  const s1 = await f.signIn(p);
  f.svc.state.dropBackchannel = true; // lost: the synchroniser finds it
  const t0 = Date.now();
  await admin(`/${f.REALM}/users/${p.sub}/logout`, { method: "POST" });
  await f.until("found by comparison", async () => (await f.orders(s1.cookie)).status === 401);
  console.log(`lost back-channel notification: session refused after ${Date.now() - t0} ms by the synchroniser`);
  f.svc.state.dropBackchannel = false;
  const lost = f.svc.state.lastLogoutToken;
  assert.ok(lost, "the notification had been sent");
  await s1.ctx.close();
  // Late and repeated: the old notification arrives after a new sign-in and ends only its own session.
  await sleep(1100);
  const s2 = await f.signIn(p);
  const send = async (token: string) => { const r = await fetch(`${f.svc.base}/backchannel-logout`, { method: "POST", body: new URLSearchParams({ logout_token: token }) }); return { status: r.status, body: await r.json() as any }; };
  assert.deepEqual(await send(lost), { status: 200, body: { repeated: false } });
  assert.deepEqual(await send(lost), { status: 200, body: { repeated: true } });
  assert.equal((await f.orders(s2.cookie)).status, 200, "the new session is not affected");
  const tok = await f.tokens(p), [h, b, sig] = lost.split(".");
  const changed = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(b, "base64url").toString()), sid: "x" })).toString("base64url");
  for (const bad of ["", `${h}.${b}.`, `${h}.${changed}.${sig}`, tok.id_token, tok.access_token]) assert.equal((await send(bad)).status, 400);
  // Disabled at Keycloak.
  const rep = await adminJson(`/${f.REALM}/users/${p.sub}`), t1 = Date.now();
  await adminJson(`/${f.REALM}/users/${p.sub}`, { method: "PUT", body: JSON.stringify({ ...rep, enabled: false }) });
  await f.until("disabled user refused", async () => (await f.orders(s2.cookie)).status === 401);
  console.log(`user disabled at Keycloak: session refused after ${Date.now() - t1} ms`);
  assert.deepEqual(await f.blocks(p), [`idp_disabled:${KC}/realms/${f.REALM}`]);
  await adminJson(`/${f.REALM}/users/${p.sub}`, { method: "PUT", body: JSON.stringify({ ...rep, enabled: true }) });
  await s2.ctx.close();
  await sleep(1100);
  const s3 = await f.signIn(p); // re-enabled
  assert.equal((await f.orders(s3.cookie)).status, 200);
  // Our own lock is not lifted by Keycloak's state.
  await f.ownerDb.query("update sec.account_state set blocks = '{incident}' where user_id = $1", [p.user]);
  await f.svc.sync.runOnce();
  assert.equal((await f.orders(s3.cookie)).status, 401);
  await s3.ctx.close();
});

test("K11 identity provider unreachable: our own locks apply at once, sensitive operations stop at once, reads stop when the lease ends, a revocation made meanwhile is applied before access resumes", async () => {
  const p = await f.person("outage"), q = await f.person("locked"), r = await f.person("outage2"), m = await f.person("removed");
  await f.member(p, A, "owner"); for (const x of [q, r, m]) await f.member(x, A, "member");
  const service = await apiKey(A, null, "sync"), personal = await apiKey(A, q.user, null);
  const sp = await f.signIn(p), sq = await f.signIn(q), sr = await f.signIn(r), sm = await f.signIn(m);
  await f.ownerDb.query("update sec.policy set max_idp_staleness = '6 seconds'");
  await f.svc.sync.runOnce();
  f.svc.sync.partitioned = true;
  const t0 = Date.now();
  try {
    assert.equal((await admin(`/${f.REALM}/users/${r.sub}/logout`, { method: "POST" })).status, 204); // revoked at Keycloak, we cannot hear it
    assert.equal((await f.orders(sp.cookie)).status, 200, "reads continue inside the lease");
    assert.equal((await f.orders(sr.cookie)).status, 200, "the bounded window: revoked at the provider, not yet known here");
    const ex = await f.call(`/api/b/${A}/export`, { cookie: sp.cookie });
    assert.deepEqual([ex.status, ex.body.error], [503, "identity_provider_unavailable"], "sensitive operations need a live answer");
    await f.ownerDb.query("insert into sec.account_state (user_id, blocks) values ($1, '{incident}') on conflict (user_id) do update set blocks = '{incident}'", [q.user]);
    assert.equal((await f.orders(sq.cookie)).status, 401, "our own lock applies on the next request");
    assert.equal((await f.call("/api/key/orders", personal)).status, 403, "a locked person's key too");
    await f.ownerDb.query("update core.membership set active = false where user_id = $1", [m.user]);
    assert.equal((await f.orders(sm.cookie)).status, 403, "membership removal applies on the next request");
    await f.until("lease ends", async () => (await f.orders(sp.cookie)).status === 503, 12000);
    console.log(`outage: reads refused ${Date.now() - t0} ms after the cut (lease 6000 ms)`);
    assert.equal((await f.orders(sp.cookie)).body.error, "identity_state_not_confirmed");
    assert.equal((await f.call("/api/key/orders", service)).status, 200, "a service identity does not depend on the sign-in provider");
  } finally { f.svc.sync.partitioned = false; }
  await f.svc.sync.runOnce();
  assert.equal((await f.orders(sp.cookie)).status, 200, "back without a new sign-in");
  assert.equal((await f.orders(sr.cookie)).status, 401, "the revocation made during the outage is applied before access resumes");
  await f.ownerDb.query("update sec.policy set max_idp_staleness = '60 seconds'");
  for (const s of [sp, sq, sr, sm]) await s.ctx.close();
});

test("K11 cost of the checks: server session, live check for sensitive requests, one synchroniser run (local, single user, no load test)", async () => {
  const people: Person[] = [], sessions: BrowserContext[] = [];
  let cookie = "";
  for (let i = 0; i < 5; i++) { const p = await f.person(`cost${i}`); await f.member(p, A, "admin"); const s = await f.signIn(p); people.push(p); sessions.push(s.ctx); cookie = s.cookie; }
  const time = async (fn: () => Promise<unknown>, n = 40) => { const xs: number[] = []; for (let i = 0; i < n; i++) { const t = performance.now(); await fn(); xs.push(performance.now() - t); } xs.sort((a, b) => a - b); return `median ${xs[n >> 1].toFixed(1)} ms, p95 ${xs[Math.floor(n * 0.95)].toFixed(1)} ms`; };
  console.log(`read with server session: ${await time(() => f.orders(cookie))}`);
  console.log(`sensitive request with live check: ${await time(() => f.call(`/api/b/${A}/export`, { cookie }))}`);
  console.log(`one synchroniser run with ${(await f.ownerDb.query("select count(distinct user_id)::int n from sec.session where revoked_at is null")).rows[0].n} signed-in people: ${await time(() => f.svc.sync.runOnce(), 10)}`);
  for (const c of sessions) await c.close();
  void people;
});

test("K10 level-based step-up: a passkey raises the session to g3; without one g3 cannot be reached; the level is judged by our service", async () => {
  const p = await f.person("levels"), s = await f.signIn(p);
  const level = async (ctx: BrowserContext) => (await f.ownerDb.query("select level from sec.session where id = $1", [(await f.sidOf(ctx)).slice(4)])).rows[0].level;
  assert.equal(await level(s.ctx), 2);
  const page = await s.ctx.newPage();
  page.on("dialog", (d) => void d.accept("key"));
  await virtualAuthenticator(page, true);
  const req = authRequest(f.REALM, "web", { acr_values: "g2", kc_action: "webauthn-register-passwordless" });
  await page.goto(req.url); await page.click("#registerWebAuthn"); await waitCallback(req.state); await page.waitForURL(/:3998\/cb/); // the browser has finished this navigation
  await page.goto(`${f.svc.base}/login?level=g3`);
  await page.waitForTimeout(500);
  if (!/\/callback/.test(page.url())) await page.click("#authenticateWebAuthnButton", { timeout: 5000 }).catch(() => {});
  await page.waitForURL(/\/callback/);
  assert.match(await text(page), /"acr":"g3"/);
  assert.equal(await level(s.ctx), 3);
  await s.ctx.close();
  const q = await f.person("nolevel"), t = await f.signIn(q), tp = await t.ctx.newPage();
  await tp.goto(`${f.svc.base}/login?level=g3`); await tp.waitForLoadState();
  assert.ok(!/signedIn/.test(await text(tp)), "no passkey: g3 is not given");
  await t.ctx.close();
  const auth = await f.connect("auth"); // a token below the baseline opens no session, whatever Keycloak's client setting says
  await assert.rejects(auth.query("select sec.open_session('x', $1, $2, 'sid', now(), 1, '1 hour')", [`${KC}/realms/${f.REALM}`, q.sub]), /second factor required/);
  await auth.end();
});

test("K10/K12 transaction approval: second person, exact parameters, single use, dropped when rights change, same rule on every channel", async () => {
  const ann = await f.person("ann"), ben = await f.person("ben"), mia = await f.person("mia"), cem = await f.person("cem");
  const C = (await f.ownerDb.query("insert into core.business values (gen_random_uuid(), 'C') returning id")).rows[0].id as string;
  await f.member(ann, C, "owner"); await f.member(ben, C, "admin"); await f.member(mia, C, "member"); await f.member(cem, A, "admin");
  const [sa, sb, sm, sc] = [await f.signIn(ann), await f.signIn(ben), await f.signIn(mia), await f.signIn(cem)];
  const ask = (value: string, who = sa) => f.post(`/api/b/${C}/approvals`, who.cookie, { value });
  const decide = (id: string, approve: boolean, who = sb, biz = C) => f.post(`/api/b/${biz}/approvals`, who.cookie, { decide: id, approve });
  const run = (id: string | undefined, value: string, who = sa) => f.post(`/api/b/${C}/setting/execute`, who.cookie, { approval: id, value });
  const status = async (id: string) => (await f.ownerDb.query("select status from sec.approval where id = $1", [id])).rows[0].status;
  const approved = async (v: string) => { const id = (await ask(v)).body.id as string, d = await decide(id, true); assert.equal(d.status, 200, JSON.stringify(d.body)); return id; };
  const set = (p: Person, change: string) => f.ownerDb.query(`update core.membership set ${change} where user_id = $1 and business_id = $2`, [p.user, C]);

  assert.equal((await ask("v0", sm)).status, 403, "a member cannot ask");
  const id1 = (await ask("v1")).body.id;
  assert.equal((await run(id1, "v1")).status, 409, "not approved yet");
  assert.equal((await decide(id1, true, sa)).status, 403, "the requester cannot approve");
  assert.equal((await decide(id1, true, sm)).status, 403, "a member cannot approve");
  assert.equal((await decide(id1, true, sc, A)).status, 403, "an admin of another business cannot approve");
  assert.equal((await decide(id1, true)).status, 200);
  assert.deepEqual([(await run(id1, "v2")).body.error, await status(id1)], ["approval_parameters_differ", "approved"]);
  const many = await Promise.all(Array.from({ length: 5 }, () => run(id1, "v1")));
  assert.deepEqual(many.map((r) => r.status).sort(), [200, 409, 409, 409, 409], "consumed exactly once under concurrency");
  assert.deepEqual((await f.call(`/api/b/${C}/setting`, { cookie: sa.cookie })).body, { value: "v1", changes: 1 });
  const rejected = (await ask("v3")).body.id; await decide(rejected, false);
  assert.equal((await run(rejected, "v3")).status, 409);
  const expired = await approved("v4"); await f.ownerDb.query("update sec.approval set expires_at = now() - interval '1 second' where id = $1", [expired]);
  assert.equal((await run(expired, "v4")).status, 409);
  // The approver loses the role or leaves, or an approver's credentials change: open approvals fall and do not revive.
  const a5 = await approved("v5"); await set(ben, "role = 'member'");
  assert.deepEqual([await status(a5), (await run(a5, "v5")).status], ["invalid", 409]);
  await set(ben, "role = 'admin'");
  assert.equal((await run(a5, "v5")).status, 409, "getting the role back does not revive it");
  const a6 = await approved("v6"); await set(ben, "active = false");
  assert.equal(await status(a6), "invalid");
  await set(ben, "active = true");
  const a7 = await approved("v7"); await f.ownerDb.query("update sec.account_state set hold_until = now() + interval '1 hour' where user_id = $1", [ben.user]);
  assert.equal(await status(a7), "invalid");
  await f.endWait(ben);
  // A new approver waits before approving.
  await f.ownerDb.query("update sec.policy set approver_wait = '1 hour'");
  await f.ownerDb.query("update core.membership set approver_since = now() - interval '2 hours' where user_id = $1", [ann.user]);
  await set(ben, "role = 'member'"); await set(ben, "role = 'admin'");
  const a9 = (await ask("v9")).body.id;
  assert.equal((await decide(a9, true)).status, 403, "waiting period of a new approver");
  await f.ownerDb.query("update sec.policy set approver_wait = '0'");
  // Old authentication; API-key and job channel; another business; direct SQL.
  const b1 = await approved("v10");
  await f.ownerDb.query("update sec.session set auth_time = now() - interval '1 hour' where id = $1", [sa.cookie.slice(4)]);
  assert.equal((await run(b1, "v10")).body.error, "step_up_required");
  await f.ownerDb.query("update sec.session set auth_time = now() where id = $1", [sa.cookie.slice(4)]);
  const jobKey = await apiKey(C, null, "job");
  const viaKey = (approval: string | undefined, value: string) => f.call("/api/key/setting/execute", jobKey, { method: "POST", body: JSON.stringify({ approval, value }) });
  assert.equal((await viaKey(undefined, "v10")).status, 409, "no approval over the API channel");
  assert.equal((await viaKey(b1, "other")).status, 409, "other parameters over the API channel");
  assert.equal((await f.post(`/api/b/${A}/setting/execute`, sc.cookie, { approval: b1, value: "v10" })).status, 409, "an approval of another business is not usable");
  assert.equal((await viaKey(b1, "v10")).status, 200, "a job may carry out the approved change once");
  assert.equal((await viaKey(b1, "v10")).status, 409);
  await assert.rejects(f.appDb.query("insert into ledger.provider_setting (business_id, value) values ($1, 'x')", [C]), /permission denied/);
  await assert.rejects(f.appDb.query("update sec.approval set status = 'approved'"), /permission denied/);
  // Removal of the approver at the same moment as the execution.
  const seen: Record<string, number> = {};
  for (let i = 0; i < 12; i++) {
    const id = await approved(`r${i}`);
    const [r] = await Promise.all([run(id, `r${i}`), sleep(i * 5).then(() => set(ben, "active = false"))]);
    const key = `${r.status}/${await status(id)}`; seen[key] = (seen[key] ?? 0) + 1;
    assert.ok(["200/used", "409/invalid", "403/invalid"].includes(key), `${key} ${JSON.stringify(r.body)}`);
    await set(ben, "active = true");
  }
  console.log(`execution against simultaneous removal of the approver: ${JSON.stringify(seen)}`);
  for (const s of [sa, sb, sm, sc]) await s.ctx.close();
});
