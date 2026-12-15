// Integrated identity + authorization experiment (K10, K11, K12, K13, K19, K20): Keycloak sign-in, our server session,
// verified business scope in PostgreSQL (D-034) and revocation on the next request. Synthetic data, fresh realm and DB.
// Run: node --env-file=../.env --test --test-concurrency=1 test/integrated.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import pg from "pg";
import { KC, admin, submitLogin } from "./kc-lib.ts";
import { PW, setup, sleep, type Fixture, type Person } from "./integrated-lib.ts";
import { authTimeOf } from "../integrated/service.ts";

let f: Fixture, A: string, B: string, REALM: string, svc: Fixture["svc"], ownerDb: pg.Client, appDb: pg.Client;
let signIn: Fixture["signIn"], call: Fixture["call"];
const who: Record<string, Person> = {};
before(async () => {
  f = await setup({ stepUp: "5 seconds" });
  ({ A, B, REALM, svc, ownerDb, appDb, signIn, call } = f);
  for (const n of ["alice", "bobby", "carol"]) who[n] = await f.person(n);
  await f.member(who.alice, A, "owner"); await f.member(who.bobby, A, "member"); await f.member(who.carol, B, "owner");
});
after(async () => { await f?.close(); });
const bearer = async (p: Person): Promise<string> => (await f.tokens(p)).access_token;

test("K13/K19 verified scope: own business only, other or invented business refused, runtime role cannot forge the scope or a session", async () => {
  const s = await signIn(who.alice);
  try {
    const own = await call(`/api/b/${A}/orders`, { cookie: s.cookie });
    assert.equal(own.status, 200);
    assert.deepEqual(own.body.orders.map((o: any) => o.total), ["10.10", "20.20"]);
    assert.ok(own.body.orders.every((o: any) => o.business_id === A));
    assert.equal((await call(`/api/b/${B}/orders`, { cookie: s.cookie })).status, 403, "not a member of B");
    assert.equal((await call(`/api/b/${randomUUID()}/orders`, { cookie: s.cookie })).status, 403, "invented business");
    assert.equal((await call(`/api/b/${A}/orders`, {})).status, 401, "no session");
    const cross = await call(`/api/b/${A}/orders`, { cookie: s.cookie, "content-type": "application/json" }, { method: "POST", body: JSON.stringify({ business_id: B, total: "1.00", currency: "TRY" }) });
    assert.equal(cross.status, 403, JSON.stringify(cross.body));
    assert.equal(cross.body.error, "rls_violation", "writing into B through A's scope is refused by RLS");
  } finally { await s.ctx.close(); }
  // Direct SQL with the runtime role.
  await assert.rejects(appDb.query("select * from ledger.business_order"), /no verified business scope/);
  await appDb.query("select set_config('app.business_id', $1, false)", [B]); // the İP-3 mechanism has no effect here
  await assert.rejects(appDb.query("select * from ledger.business_order"), /no verified business scope/);
  await assert.rejects(appDb.query("insert into sec.scope values (pg_backend_pid(), pg_current_xact_id(), $1, 'x')", [B]), /permission denied/);
  await assert.rejects(appDb.query("insert into sec.session (id, user_id, auth_time, level, expires_at) values ('forged', $1, now(), 3, now() + interval '1 hour')", [who.carol.user]), /permission denied/);
  await appDb.query("begin");
  await assert.rejects(appDb.query("select sec.enter_business('no-such-session', $1)", [B]), /session not valid/);
  await appDb.query("rollback");
});

test("K11 server session: our revocation, Keycloak back-channel logout, membership removal and role change all apply on the next request", async () => {
  const a = await signIn(who.alice);
  const b = await signIn(who.bobby);
  try {
    assert.equal((await call(`/api/b/${A}/orders`, { cookie: b.cookie })).body.role, "member");
    await ownerDb.query("update core.membership set role = 'admin' where user_id = $1 and business_id = $2", [who.bobby.user, A]);
    assert.equal((await call(`/api/b/${A}/orders`, { cookie: b.cookie })).body.role, "admin", "role change seen on the next request");
    await ownerDb.query("update core.membership set active = false where user_id = $1 and business_id = $2", [who.bobby.user, A]);
    assert.equal((await call(`/api/b/${A}/orders`, { cookie: b.cookie })).status, 403, "membership removal on the next request");
    await ownerDb.query("update core.membership set active = true, role = 'member' where user_id = $1 and business_id = $2", [who.bobby.user, A]);
    // Keycloak admin logout → back-channel logout token → our session revoked.
    assert.equal((await call(`/api/b/${A}/orders`, { cookie: a.cookie })).status, 200);
    assert.equal((await admin(`/${REALM}/users/${who.alice.sub}/logout`, { method: "POST" })).status, 204);
    let st = 200;
    for (let i = 0; i < 30 && st === 200; i++) { await new Promise((r) => setTimeout(r, 100)); st = (await call(`/api/b/${A}/orders`, { cookie: a.cookie })).status; }
    assert.equal(st, 401, "Keycloak logout reached our session through the back channel");
    // Our own revocation (e.g. security centre, incident): next request refused.
    const auth = await f.connect("auth");
    await auth.query("update sec.session set revoked_at = now() where user_id = $1 and revoked_at is null", [who.bobby.user]);
    await auth.end();
    assert.equal((await call(`/api/b/${A}/orders`, { cookie: b.cookie })).status, 401);
  } finally { await a.ctx.close(); await b.ctx.close(); }
});

test("K11 bearer tokens: local JWT check misses a revocation; introspection on every request sees it; latency and IdP outage recorded", async () => {
  const token = await bearer(who.carol);
  const s = await signIn(who.carol);
  const auth = { authorization: `Bearer ${token}` };
  try {
    svc.state.mode = "local-jwt";
    const first = await call(`/api/b/${B}/orders`, auth);
    assert.equal(first.status, 200, JSON.stringify(first.body));
    svc.state.mode = "introspection";
    assert.equal((await call(`/api/b/${B}/orders`, auth)).status, 200);
    // Latency per request (synthetic, local): introspection vs server session.
    const time = async (n: number, h: Record<string, string>) => { const t0 = performance.now(); for (let i = 0; i < n; i++) assert.equal((await call(`/api/b/${B}/orders`, h)).status, 200); return (performance.now() - t0) / n; };
    const intro = await time(30, auth);
    svc.state.mode = "server-session";
    const sess = await time(30, { cookie: s.cookie });
    console.log(`mean request time (local, 30 calls): introspection ${intro.toFixed(1)} ms, server session ${sess.toFixed(1)} ms`);
    // IdP outage: introspection fails closed; established server sessions keep working.
    svc.state.mode = "introspection"; svc.state.introspectUrl = "http://127.0.0.1:1/introspect";
    assert.equal((await call(`/api/b/${B}/orders`, auth)).status, 503, "fail closed when the IdP cannot be asked");
    svc.state.introspectUrl = `${KC}/realms/${REALM}/protocol/openid-connect/token/introspect`;
    // Revocation at Keycloak: local JWT still accepts the token, introspection refuses it.
    await admin(`/${REALM}/users/${who.carol.sub}/logout`, { method: "POST" });
    svc.state.mode = "local-jwt";
    const local = (await call(`/api/b/${B}/orders`, auth)).status;
    svc.state.mode = "introspection";
    const intr = (await call(`/api/b/${B}/orders`, auth)).status;
    console.log(`after Keycloak logout: local JWT check -> ${local}, introspection -> ${intr}`);
    assert.equal(local, 200, "expected weakness of local-only validation (recorded)");
    assert.equal(intr, 401);
  } finally { svc.state.mode = "server-session"; await s.ctx.close(); }
});

test("K10 a token without auth_time counts as never authenticated (no fallback to iat)", () => {
  assert.equal(authTimeOf({ iat: Math.floor(Date.now() / 1000) } as any), 0);
  assert.equal(authTimeOf({ auth_time: "soon" }), 0);
  assert.equal(authTimeOf({ auth_time: 1700000000 }), 1700000000);
});

test("K10 sensitive operation needs a recent authentication; re-authentication with max_age=0 gives a new session", async () => {
  const s = await signIn(who.alice);
  try {
    assert.equal((await call(`/api/b/${A}/export`, { cookie: s.cookie })).status, 200, "fresh sign-in");
    await new Promise((r) => setTimeout(r, 6000));
    const stale = await call(`/api/b/${A}/export`, { cookie: s.cookie });
    assert.equal(stale.status, 401);
    assert.equal(stale.body.error, "step_up_required");
    assert.equal((await call(`/api/b/${A}/orders`, { cookie: s.cookie })).status, 200, "ordinary reads continue");
    await signIn(who.alice, { ctx: s.ctx, query: "?max_age=0" }); // password and second factor again
    const fresh = (await s.ctx.cookies(svc.base)).find((c) => c.name === "sid")!;
    assert.notEqual(`sid=${fresh.value}`, s.cookie, "new session id after re-authentication");
    assert.equal((await call(`/api/b/${A}/export`, { cookie: `sid=${fresh.value}` })).status, 200);
  } finally { await s.ctx.close(); }
});

test("K12 last owner cannot be removed or demoted; dual approval, once on, cannot be switched off", async () => {
  await assert.rejects(ownerDb.query("update core.membership set role = 'admin' where user_id = $1 and business_id = $2", [who.alice.user, A]), /last owner/);
  await assert.rejects(ownerDb.query("delete from core.membership where user_id = $1 and business_id = $2", [who.alice.user, A]), /last owner/);
  await ownerDb.query("update core.membership set role = 'owner' where user_id = $1 and business_id = $2", [who.bobby.user, A]);
  await ownerDb.query("update core.membership set role = 'admin' where user_id = $1 and business_id = $2", [who.alice.user, A]); // allowed: another owner exists
  await ownerDb.query("update core.business_policy set dual_approval = true where business_id = $1", [A]);
  await assert.rejects(ownerDb.query("update core.business_policy set dual_approval = false where business_id = $1", [A]), /cannot be switched off/);
  await assert.rejects(ownerDb.query("delete from core.business_policy where business_id = $1", [A]), /cannot be switched off/, "delete + re-insert is refused");
  // Moving the owner row to another business counts as removal.
  await assert.rejects(ownerDb.query("update core.membership set business_id = $3 where user_id = $1 and business_id = $2", [who.bobby.user, A, B]), /last owner/);
  // Two concurrent demotions of the only two owners of B: at most one succeeds.
  await ownerDb.query("insert into core.membership (user_id, business_id, role, active) values ($1, $2, 'owner', true) on conflict (user_id, business_id) do update set role = 'owner', active = true", [who.alice.user, B]);
  const c1 = await f.connect("owner");
  const c2 = await f.connect("owner");
  try {
    await c1.query("begin"); await c2.query("begin");
    await c1.query("update core.membership set role = 'admin' where user_id = $1 and business_id = $2", [who.alice.user, B]);
    const second = c2.query("update core.membership set role = 'admin' where user_id = $1 and business_id = $2", [who.carol.user, B]).then(() => "ok", (e) => e.message);
    await new Promise((r) => setTimeout(r, 300));
    await c1.query("commit");
    const r2 = await second;
    if (r2 === "ok") await c2.query("commit"); else await c2.query("rollback");
    const owners = (await ownerDb.query("select count(*)::int n from core.membership where business_id = $1 and role = 'owner' and active", [B])).rows[0].n;
    console.log(`concurrent demotion of both owners: second -> ${r2.slice(0, 60)}; owners left: ${owners}`);
    assert.equal(owners, 1, "an owner always remains");
    // The same race under REPEATABLE READ.
    await ownerDb.query("update core.membership set role = 'owner' where business_id = $1", [B]);
    await c1.query("begin isolation level repeatable read"); await c2.query("begin isolation level repeatable read");
    for (const c of [c1, c2]) await c.query("select count(*) from core.membership"); // both snapshots taken
    await c1.query("update core.membership set role = 'admin' where user_id = $1 and business_id = $2", [who.alice.user, B]);
    const rr = c2.query("update core.membership set role = 'admin' where user_id = $1 and business_id = $2", [who.carol.user, B]).then(() => "ok", (e) => e.message);
    await new Promise((r) => setTimeout(r, 300));
    await c1.query("commit");
    assert.match(await rr, /could not serialize/);
    await c2.query("rollback");
    assert.equal((await ownerDb.query("select count(*)::int n from core.membership where business_id = $1 and role = 'owner' and active", [B])).rows[0].n, 1);
  } finally { await c1.end(); await c2.end(); }
  await assert.rejects(ownerDb.query("truncate core.membership"), /truncate is not allowed/);
  await assert.rejects(ownerDb.query("truncate core.business_policy"), /truncate is not allowed/);
});

test("K20 API keys: a personal key stops when its owner leaves the business; a service key continues; rotation without downtime", async () => {
  const mk = async (owner: string | null, service: string | null) => {
    const id = randomBytes(6).toString("hex"), secret = randomBytes(24).toString("base64url");
    await ownerDb.query("insert into sec.api_key (id, key_hash, owner_id, service_name, business_id) values ($1, $2, $3, $4, $5)",
      [id, createHash("sha256").update(secret).digest("hex"), owner, service, A]);
    return `${id}.${secret}`;
  };
  await ownerDb.query("insert into core.membership (user_id, business_id, role, active) values ($1, $2, 'member', true) on conflict (user_id, business_id) do update set active = true, role = 'member'", [who.carol.user, A]);
  const personal = await mk(who.carol.user, null), service1 = await mk(null, "sync");
  assert.equal((await call("/api/key/orders", { "x-api-key": personal })).status, 200);
  assert.equal((await call("/api/key/orders", { "x-api-key": service1 })).status, 200);
  await ownerDb.query("update core.membership set active = false where user_id = $1 and business_id = $2", [who.carol.user, A]);
  assert.equal((await call("/api/key/orders", { "x-api-key": personal })).status, 403, "owner left: personal key refused");
  assert.equal((await call("/api/key/orders", { "x-api-key": service1 })).status, 200, "service identity continues");
  const service2 = await mk(null, "sync");
  assert.equal((await call("/api/key/orders", { "x-api-key": service2 })).status, 200, "new key works before the old one is revoked");
  await ownerDb.query("update sec.api_key set revoked_at = now() where key_hash = $1", [createHash("sha256").update(service1.split(".")[1]).digest("hex")]);
  assert.equal((await call("/api/key/orders", { "x-api-key": service1 })).status, 401);
  assert.equal((await call("/api/key/orders", { "x-api-key": service2 })).status, 200);
  assert.equal((await call("/api/key/orders", { "x-api-key": "nope.nope" })).status, 401);
});

test("sign-in binding: a callback started in another browser is refused (login CSRF); /login lets no one override client, redirect or PKCE", async () => {
  // The attacker starts a sign-in outside a browser (no pre-auth cookie), signs in with their own account and gets a
  // callback URL with a valid code and state; then lures a victim to it.
  const attacker = await f.browser.newContext({ locale: "en-US" });
  const victim = await f.browser.newContext({ locale: "en-US" });
  try {
    const start = await fetch(`${svc.base}/login`, { redirect: "manual" });
    const page = await attacker.newPage();
    await page.goto(start.headers.get("location")!);
    await submitLogin(page, "carol", PW);
    await f.fillOtp(page, who.carol);
    await page.waitForURL(/\/callback/, { timeout: 15000 });
    const stolen = page.url();
    assert.match(await page.locator("body").innerText(), /state_not_from_this_browser/, "not accepted without the pre-auth cookie");
    const vp = await victim.newPage();
    await vp.goto(stolen);
    assert.match(await vp.locator("body").innerText(), /state_not_from_this_browser/);
    assert.equal((await victim.cookies(svc.base)).some((c) => c.name === "sid"), false, "victim not signed in as the attacker");
  } finally { await attacker.close(); await victim.close(); }
  const r = await fetch(`${svc.base}/login?client_id=evil&redirect_uri=https%3A%2F%2Fevil.example%2F&code_challenge=x&state=s&max_age=0`, { redirect: "manual" });
  const loc = new URL(r.headers.get("location")!);
  assert.equal(loc.searchParams.get("client_id"), "svc");
  assert.equal(loc.searchParams.get("redirect_uri"), `${svc.base}/callback`);
  assert.notEqual(loc.searchParams.get("code_challenge"), "x");
  assert.notEqual(loc.searchParams.get("state"), "s");
  assert.equal(loc.searchParams.get("max_age"), "0", "allowed parameter passes");
});
