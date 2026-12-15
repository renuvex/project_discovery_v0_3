// K8 (linking an external identity) in the integrated system, with a local identity provider realm. Synthetic data.
// Real Google and Microsoft sign-in is not covered here (BLOCKED: needs external app registrations).
// Run: node --env-file=../.env --test --test-force-exit --test-concurrency=1 test/linking.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { BrowserContext, Page } from "playwright-core";
import { KC, admin, adminJson, authRequest, submitLogin } from "./kc-lib.ts";
import { PW, setup, sleep, text, type Fixture } from "./integrated-lib.ts";

let f: Fixture, A: string, B: string;
before(async () => { f = await setup({ syncEveryMs: 1000 }); ({ A, B } = f); });
after(async () => { await f?.close(); });

/** Starts linking in the signed-in browser and stops right before the provider's answer reaches Keycloak. */
async function linkUntilAnswer(s: { ctx: BrowserContext }, external: string): Promise<{ page: Page; answer: string }> {
  const page = await s.ctx.newPage();
  const started = await page.goto(`${f.svc.base}/me/links/local-idp/start`);
  assert.equal(started?.status(), 200, await text(page));
  await page.locator("input[type=submit], button[type=submit]").first().click();
  await page.waitForSelector("#username");
  const form = await page.locator("#kc-form-login").getAttribute("action");
  const r = await s.ctx.request.post(form!, { form: { username: external, password: PW }, maxRedirects: 0 });
  const answer = r.headers().location;
  assert.match(answer ?? "", /\/broker\/local-idp\/endpoint/);
  return { page, answer };
}
const signInVia = async (page: Page, external: string) => {
  await page.goto(`${f.svc.base}/login`); await page.click("#social-local-idp");
  await submitLogin(page, external, PW); await page.waitForLoadState();
};
const hasSession = async (ctx: BrowserContext) => (await ctx.cookies(f.svc.base)).some((k) => k.name === "sid");

test("K8 linking: only a signed-in, recently authenticated person; keyed by provider + subject; notified; membership, role and scope unchanged; then the same person signs in through it, with the second factor", async () => {
  const p = await f.person("linker"); await f.member(p, A, "admin");
  const ext = await f.idpUser("ext-linker", "somebody-else@example.test");
  const snapshot = async () => (await f.ownerDb.query("select business_id, role, active from core.membership where user_id = $1", [p.user])).rows;
  const s = await f.signIn(p), was = await snapshot(), id = s.cookie.slice(4);
  assert.equal((await f.call("/me/links/local-idp/start", {})).status, 401, "not signed in");
  await f.ownerDb.query("update sec.session set auth_time = now() - interval '1 hour' where id = $1", [id]);
  assert.equal((await f.call("/me/links/local-idp/start", { cookie: s.cookie })).body.error, "step_up_required", "old authentication");
  await f.ownerDb.query("update sec.session set auth_time = now() where id = $1", [id]);
  const { page, answer } = await linkUntilAnswer(s, "ext-linker");
  await page.goto(answer); await page.waitForURL(/\/callback/);
  assert.match(await text(page), /"action":"success"/);
  assert.deepEqual((await f.links(p)).map((l) => [l.identityProvider, l.userId]), [["local-idp", ext]]);
  await f.until("message", async () => (await f.messages(p)).includes("identity_linked:local-idp"));
  assert.deepEqual(await snapshot(), was);
  await s.ctx.close();
  const ctx = await f.newCtx(), pg = await ctx.newPage();
  try {
    await signInVia(pg, "ext-linker");
    assert.equal(await hasSession(ctx), false, "no session before the second factor");
    await f.fillOtp(pg, p); await pg.waitForURL(/\/callback/);
    const cookie = await f.sidOf(ctx);
    assert.equal((await f.ownerDb.query("select user_id from sec.session where id = $1", [cookie.slice(4)])).rows[0].user_id, p.user);
    assert.equal((await f.orders(cookie)).body.role, "admin");
    assert.equal((await f.orders(cookie, B)).status, 403);
  } finally { await ctx.close(); }
});

test("K8 Keycloak itself asks for authentication again before linking when the sign-in is old (a stolen browser session is not enough)", async () => {
  const p = await f.person("stale"), s = await f.signIn(p);
  const ra = await adminJson(`/${f.REALM}/authentication/required-actions/idp_link`);
  await adminJson(`/${f.REALM}/authentication/required-actions/idp_link`, { method: "PUT", body: JSON.stringify({ ...ra, config: { ...ra.config, max_auth_age: "1" } }) });
  try {
    await sleep(2500);
    const page = await s.ctx.newPage();
    await page.goto(authRequest(f.REALM, "web", { acr_values: "g2", kc_action: "idp_link:local-idp" }).url); // straight to Keycloak, not through our service
    assert.ok(await page.locator("#password").count(), `password asked again: ${(await text(page)).slice(0, 120)}`);
  } finally { await adminJson(`/${f.REALM}/authentication/required-actions/idp_link`, { method: "PUT", body: JSON.stringify(ra) }); await s.ctx.close(); }
  assert.deepEqual(await f.links(p), []);
});

test("K8 refused: an identity that belongs to someone else, an attacker's provider answer in the victim's browser, an unlinked identity with the same e-mail", async () => {
  const owner = await f.person("owner8"), other = await f.person("other8"), victim = await f.person("victim8");
  await f.idpUser("ext-owner"); await f.idpUser("ext-attacker"); await f.idpUser("ext-same", "victim8@example.test");
  const s1 = await f.signIn(owner), a = await linkUntilAnswer(s1, "ext-owner");
  await a.page.goto(a.answer); await a.page.waitForURL(/\/callback/); await s1.ctx.close();
  assert.equal((await f.links(owner)).length, 1);
  const s2 = await f.signIn(other), b = await linkUntilAnswer(s2, "ext-owner");
  await b.page.goto(b.answer);
  console.log(`linking an identity that belongs to another person -> ${(await text(b.page)).slice(0, 160)}`);
  assert.deepEqual(await f.links(other), []);
  assert.equal((await f.links(owner)).length, 1);
  await s2.ctx.close();
  // The attacker stops before the provider's answer is used and sends that address to a signed-in victim.
  const attacker = await f.person("attacker8"), s3 = await f.signIn(attacker), c = await linkUntilAnswer(s3, "ext-attacker");
  const sv = await f.signIn(victim), vp = await sv.ctx.newPage();
  await vp.goto(c.answer);
  console.log(`attacker's provider answer opened by the victim -> ${(await text(vp)).slice(0, 120)}`);
  assert.deepEqual(await f.links(victim), [], "nothing was linked to the victim");
  await s3.ctx.close(); await sv.ctx.close();
  // Same e-mail address, different person: no merge, no session, no new account.
  const ctx = await f.newCtx(), pg = await ctx.newPage();
  try {
    await signInVia(pg, "ext-same");
    for (let i = 0; i < 2 && await pg.locator("#kc-idp-review-profile-form [type=submit]").count(); i++) { await pg.locator("#kc-idp-review-profile-form [type=submit]").first().click(); await pg.waitForLoadState(); }
    console.log(`unlinked identity with an existing e-mail address -> ${(await text(pg)).slice(0, 160)}`);
    assert.equal(await hasSession(ctx), false);
    assert.equal(await pg.locator("#linkAccount, button[value=linkAccount]").count(), 0, "no linking offer");
    assert.deepEqual(await f.links(victim), []);
    assert.equal((await adminJson<any[]>(`/${f.REALM}/users?email=victim8@example.test&exact=true`)).length, 1);
  } finally { await ctx.close(); }
});

test("K8 a linking round trip that comes back as another person is refused and opens no session", async () => {
  const p = await f.person("starter"), q = await f.person("returner"), s = await f.signIn(p), ctx = await f.newCtx();
  try {
    await ctx.addCookies([{ name: "sid", value: s.cookie.slice(4), url: f.svc.base }]); // p's service session, no Keycloak session in this browser
    const page = await ctx.newPage();
    await page.goto(`${f.svc.base}/me/links/local-idp/start`);
    await submitLogin(page, q.name, PW); await f.fillOtp(page, q);
    await page.waitForSelector("[name=cancel-aia]"); await page.locator("[name=cancel-aia]").first().click();
    await page.waitForURL(/\/callback/);
    assert.match(await text(page), /another_user_signed_in/);
    assert.equal((await f.ownerDb.query("select count(*)::int n from sec.session where user_id = $1 and revoked_at is null", [q.user])).rows[0].n, 0);
    assert.deepEqual([...(await f.links(p)), ...(await f.links(q))], []);
  } finally { await s.ctx.close(); await ctx.close(); }
});

test("K8 two people link the same external identity at the same moment: how often both succeed is measured; our service never lets both keep it", async () => {
  let twice = 0;
  for (let i = 0; i < 8; i++) {
    const p = await f.person(`sim-a${i}`), q = await f.person(`sim-b${i}`); await f.idpUser(`ext-sim${i}`);
    const [sp, sq] = [await f.signIn(p), await f.signIn(q)];
    const [x, y] = [await linkUntilAnswer(sp, `ext-sim${i}`), await linkUntilAnswer(sq, `ext-sim${i}`)];
    await Promise.all([x.page.goto(x.answer).catch(() => {}), y.page.goto(y.answer).catch(() => {})]);
    await f.svc.sync.runOnce();
    // Our service undoes the second link at once (already during the callback), so its refusal message is the trace.
    if ([...(await f.messages(p)), ...(await f.messages(q))].includes("identity_link_refused:local-idp")) twice++;
    assert.equal((await f.links(p)).length + (await f.links(q)).length, 1, "after one run exactly one person has it");
    await sp.ctx.close(); await sq.ctx.close();
  }
  console.log(`simultaneous linking of one identity by two people: Keycloak alone stored it twice in ${twice} of 8 runs`);
});

test("K8 unlinking: recent authentication, notified, sessions end, the identity no longer signs in; the last sign-in method stays", async () => {
  const p = await f.person("unlinker"); await f.member(p, A, "member"); await f.idpUser("ext-unlink");
  const s = await f.signIn(p), a = await linkUntilAnswer(s, "ext-unlink");
  await a.page.goto(a.answer); await a.page.waitForURL(/\/callback/);
  await f.svc.sync.runOnce(); await f.endWait(p);
  let cookie = await f.sidOf(s.ctx); const tok = await f.tokens(p);
  const viaAccount = await fetch(`${KC}/realms/${f.REALM}/account/linked-accounts/local-idp`, { method: "DELETE", headers: { authorization: `Bearer ${tok.access_token}`, accept: "application/json" } });
  console.log(`account API unlink with the person's own token -> ${viaAccount.status} ${(await viaAccount.text()).slice(0, 120)}`);
  assert.ok([401, 403].includes(viaAccount.status), "Keycloak's account API is no way round");
  // Without a password the provider is the only first step: it must stay.
  const pwd = (await f.creds(p)).find((c) => c.type === "password");
  assert.equal((await admin(`/${f.REALM}/users/${p.sub}/credentials/${pwd.id}`, { method: "DELETE" })).status, 204);
  assert.equal((await f.post("/me/links/local-idp/remove", cookie)).status, 401, "the removed password ended the sessions");
  const viaCtx = await f.newCtx(), vp = await viaCtx.newPage();
  await sleep(1100); await signInVia(vp, "ext-unlink"); await f.fillOtp(vp, p); await vp.waitForURL(/\/callback/);
  await f.endWait(p);
  assert.equal((await f.post("/me/links/local-idp/remove", await f.sidOf(viaCtx))).body.error, "last_sign_in_method");
  await viaCtx.close();
  assert.equal((await admin(`/${f.REALM}/users/${p.sub}/reset-password`, { method: "PUT", body: JSON.stringify({ type: "password", value: PW, temporary: false }) })).status, 204);
  await f.see(p); await sleep(1100); await s.ctx.clearCookies();
  cookie = (await f.signIn(p, { ctx: s.ctx })).cookie; await f.endWait(p);
  const role = (await f.orders(cookie)).body.role;
  await f.ownerDb.query("update sec.session set auth_time = now() - interval '1 hour' where id = $1", [cookie.slice(4)]);
  assert.equal((await f.post("/me/links/local-idp/remove", cookie)).body.error, "step_up_required");
  await f.ownerDb.query("update sec.session set auth_time = now() where id = $1", [cookie.slice(4)]);
  assert.equal((await f.post("/me/links/local-idp/remove", cookie)).status, 200);
  assert.deepEqual(await f.links(p), []);
  assert.equal((await f.orders(cookie)).status, 401, "sessions end");
  assert.ok((await f.messages(p)).includes("identity_unlinked:local-idp"));
  await s.ctx.close();
  const ctx = await f.newCtx(), pg = await ctx.newPage();
  await signInVia(pg, "ext-unlink"); await sleep(500);
  assert.equal(await hasSession(ctx), false, "the unlinked identity gives no access");
  await ctx.close();
  await sleep(1100);
  const again = await f.signIn(p);
  assert.equal((await f.orders(again.cookie)).body.role, role, "membership and role untouched");
  await again.ctx.close();
});
