// Security assessment v2 measurements, kept as regression checks (16.12.2026): password hash upgrade on sign-in (H1),
// failure messages and lockout (L1, L2), what Keycloak keeps in its own database (K1-K6) and how our server session
// follows Keycloak's idle timeout (S1). Synthetic people in a fresh realm; Keycloak's database is opened read only.
// Only formats, counts and true/false comparisons are printed or asserted; no secret value is printed.
// Tests named "recorded finding" assert the behaviour that was measured, so that an upgrade or a configuration change
// that alters it is noticed. They are findings, not acceptance: passing means "still behaves as measured".
// Run: node --env-file=../.env --test --test-force-exit --test-concurrency=1 test/store-and-lockout.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";
import type { BrowserContext, Page } from "playwright-core";
import { adminJson, authRequest, submitLogin, virtualAuthenticator, waitCallback } from "./kc-lib.ts";
import { PW, setup, sleep, text, type Fixture, type Person } from "./integrated-lib.ts";

let f: Fixture, kdb: pg.Client, realmId: string, victim: Person, open: { ctx: BrowserContext; cookie: string }, keyPage: Page;
const GENERIC = "Invalid username or password.";

before(async () => {
  f = await setup({ syncEveryMs: 2000 });
  const e = process.env;
  kdb = new pg.Client({ host: e.SPIKE_PG_HOST, port: Number(e.SPIKE_PG_PORT), user: e.SPIKE_PG_USER, password: e.SPIKE_PG_PASSWORD, database: e.KEYCLOAK_DB_NAME ?? "keycloak" });
  await kdb.connect();
  await kdb.query("set default_transaction_read_only = on");
  realmId = (await kdb.query("select id from realm where name = $1", [f.REALM])).rows[0].id;
  victim = await f.person("victim"); await f.member(victim, f.A, "admin");
});
after(async () => { await kdb?.end(); await f?.close(); });

/** The distinct error texts on the page (the theme repeats the same text in several elements). */
const errorText = async (page: Page) => [...new Set((await page.locator("#input-error, .kc-feedback-text, .alert-error, [id^=input-error]").allInnerTexts().catch(() => []))
  .map((x) => x.trim()).filter(Boolean))].join(" | ");
/** Two wrong passwords less than a second apart (Keycloak's "quick login" rule). Returns the time between the two answers. */
async function quickFailures(name: string): Promise<number> {
  const ctx = await f.newCtx(), page = await ctx.newPage();
  await page.goto(`${f.svc.base}/login`); await submitLogin(page, name, "wrong-password"); await page.waitForLoadState();
  const t0 = performance.now(); await submitLogin(page, name, "wrong-password"); await page.waitForLoadState();
  const ms = performance.now() - t0; await sleep(400); await ctx.close(); return ms;
}
type Lock = { disabled: boolean; numFailures: number };
const lockOf = (p: Person) => adminJson<Lock>(`/${f.REALM}/attack-detection/brute-force/users/${p.sub}`);
const passwordHash = async (sub: string) => {
  const rows = (await kdb.query("select credential_data from credential where user_id = $1 and type = 'password'", [sub])).rows;
  assert.equal(rows.length, 1, "one password credential");
  return JSON.parse(rows[0].credential_data) as { algorithm: string; hashIterations: number; additionalParameters?: Record<string, string[]> };
};

test("H1 an imported legacy password hash is re-hashed with Argon2id at the next successful sign-in", async () => {
  const before = await passwordHash(victim.sub);
  assert.equal(before.algorithm, "pbkdf2-sha512", "the imported hash is the legacy format");
  open = await f.signIn(victim);
  const now = await passwordHash(victim.sub), p = now.additionalParameters ?? {};
  console.log(`H1 after sign-in: ${now.algorithm}, iterations ${now.hashIterations}, ${JSON.stringify(p)}`);
  assert.equal(now.algorithm, "argon2");
  // Keycloak's built-in defaults (OWASP minimum option m=7 MiB, t=5, p=1). A change in a new version should be seen and reassessed.
  assert.deepEqual([p.type?.[0], p.memory?.[0], String(now.hashIterations), p.parallelism?.[0]], ["id", "7168", "5", "1"]);
});

test("L0 the person adds a passkey (used by L3)", async () => {
  keyPage = await open.ctx.newPage();
  keyPage.on("dialog", (d) => void d.accept("key"));
  await virtualAuthenticator(keyPage, true);
  const req = authRequest(f.REALM, "web", { acr_values: "g2", kc_action: "webauthn-register-passwordless" });
  await keyPage.goto(req.url); await keyPage.waitForSelector("#registerWebAuthn, #otp");
  if (await keyPage.locator("#otp").count()) await f.fillOtp(keyPage, victim);
  await keyPage.click("#registerWebAuthn");
  assert.ok((await waitCallback(req.state)).searchParams.get("code"));
  open = await f.signIn(victim); // a credential change ends older sessions of our service
  await f.until("the new session answers", async () => (await f.orders(open.cookie)).status === 200);
});

test("L1 existing, unknown and locked accounts get the same message (no enumeration through the login form)", async () => {
  const seen: Record<string, string[]> = {};
  for (const [who, name] of [["existing", victim.name], ["unknown", `nobody-${Date.now()}`]] as const) {
    const ctx = await f.newCtx(), page = await ctx.newPage(); seen[who] = [];
    await page.goto(`${f.svc.base}/login`);
    for (let i = 0; i < 7; i++) { // the attempts come quickly, so the account is locked during most of them (see L4)
      if (!(await page.locator("#username").count()) && !(await page.locator("#password").count())) await page.goto(`${f.svc.base}/login`);
      const t0 = performance.now();
      await submitLogin(page, name, `wrong-password-${i}`); await page.waitForLoadState();
      seen[who].push(await errorText(page));
      console.log(`L1 ${who} attempt ${i + 1}: ${(performance.now() - t0).toFixed(0)} ms`); // timing is observed, not asserted
    }
    await ctx.close();
  }
  assert.deepEqual(new Set([...seen.existing, ...seen.unknown]), new Set([GENERIC]));
});

test("L2 a stranger's failed attempts do not end the victim's open session; the victim's own new sign-in is refused while locked (recorded finding)", async () => {
  await sleep(2500);
  assert.equal((await f.orders(open.cookie)).status, 200, "the open session keeps working");
  assert.deepEqual(await f.blocks(victim), [], "no block in our database");
  const lock = await lockOf(victim);
  console.log(`L2 Keycloak brute-force state of the victim: locked ${lock.disabled}, failures ${lock.numFailures}`);
  const r = await adminJson<Record<string, unknown>>(`/${f.REALM}`); // the effective settings, including Keycloak defaults we did not set
  console.log("L2 realm brute-force settings:", JSON.stringify(Object.fromEntries(["bruteForceStrategy", "failureFactor", "waitIncrementSeconds",
    "maxFailureWaitSeconds", "maxDeltaTimeSeconds", "quickLoginCheckMilliSeconds", "minimumQuickLoginWaitSeconds", "permanentLockout",
    "maxTemporaryLockouts"].map((k) => [k, r[k]]))));
  assert.equal(lock.disabled, true, "the stranger's attempts locked the account temporarily");
  const ctx = await f.newCtx(), page = await ctx.newPage();
  await page.goto(`${f.svc.base}/login`); await submitLogin(page, victim.name, PW); await page.waitForLoadState();
  const msg = await errorText(page);
  await ctx.close();
  // Finding: anyone who knows the user name can keep a real person out of new sign-ins (temporary lockout, no CAPTCHA
  // or per-source limit in this setup). The message is the generic one, so the person is not told why.
  assert.equal(msg, GENERIC, "the correct password is refused while the temporary lock lasts");
});

test("L3 while locked: step-up with a passkey inside a sign-in that is already open; a fresh sign-in has no way past the password (recorded behaviour)", async () => {
  if (!(await lockOf(victim)).disabled) await quickFailures(victim.name); // the lock of L1 may have run out on a slow machine
  const lock = await lockOf(victim);
  assert.equal(lock.disabled, true, "still locked");
  await keyPage.goto(`${f.svc.base}/login?level=g3`); await keyPage.waitForTimeout(500);
  if (!/\/callback/.test(keyPage.url())) await keyPage.click("#authenticateWebAuthnButton", { timeout: 5000 }).catch(() => {});
  await keyPage.waitForURL(/\/callback/, { timeout: 8000 }).catch(() => {});
  const stepUp = /signedIn/.test(await text(keyPage));
  // A fresh sign-in starts with the password form (level 1) in our flow: no passkey is offered there.
  const ctx = await f.newCtx(), page = await ctx.newPage();
  await page.goto(`${f.svc.base}/login?level=g3`); await page.waitForSelector("#password");
  const offered = await page.locator("#authenticateWebAuthnButton").count();
  await ctx.close();
  console.log(`L3 locked: passkey step-up in the open sign-in succeeded: ${stepUp}; passkey offered at a fresh sign-in: ${offered > 0}; page: ${stepUp ? "-" : (await text(keyPage)).slice(0, 160)}`);
  assert.equal(stepUp, true);
  assert.equal(offered, 0);
});

test("L4 when the lock starts and how one attempt renews it: 2 quick failures or 5 slow ones; a single failure after an expiry locks again only from the fifth failure on (recorded finding)", async () => {
  const wait = 4; // seconds instead of 60, only to keep the test short; the rule is the same
  await adminJson(`/${f.REALM}`, { method: "PUT", body: JSON.stringify({ waitIncrementSeconds: wait }) });
  try {
    const p = await f.person("slow"), ctx = await f.newCtx(), page = await ctx.newPage();
    const fail = async () => { await page.goto(`${f.svc.base}/login`); await submitLogin(page, p.name, "wrong-password"); await page.waitForLoadState(); await sleep(400); return lockOf(p); };
    const slow: boolean[] = [];
    for (let i = 0; i < 5; i++) { if (i) await sleep(1300); slow.push((await fail()).disabled); }
    console.log("L4 locked after each slow failure:", slow.join(", "));
    assert.deepEqual(slow, [false, false, false, false, true], "slow failures: the fifth one locks");
    const renewed: boolean[] = [];
    for (let i = 0; i < 2; i++) {
      await f.until("the lock expires", async () => !(await lockOf(p)).disabled, 20000);
      await sleep(1100);
      renewed.push((await fail()).disabled);
    }
    console.log("L4 locked again by one failure after expiry:", renewed.join(", "));
    // Finding: after the threshold has been passed once, one wrong attempt per expiry keeps the account locked; Keycloak
    // forgets the failures only 12 hours (maxDeltaTimeSeconds) after the last one, or at a successful sign-in.
    assert.deepEqual(renewed, [true, true]);
    await ctx.close();
    // Starting from the two quick failures, the count goes on, but single failures lock only once it reaches failureFactor (5).
    const fast = await f.person("fastfirst"), ms = await quickFailures(fast.name), first = await lockOf(fast); // the quick rule waits minimumQuickLoginWaitSeconds (60)
    assert.ok(ms < 1000 && first.disabled, `quick lock after ${ms.toFixed(0)} ms: ${first.disabled}`);
    const ctx2 = await f.newCtx(), page2 = await ctx2.newPage(), after: [boolean, number][] = [];
    for (let i = 0; i < 4; i++) {
      await f.until("the lock expires", async () => !(await lockOf(fast)).disabled, 70000); await sleep(1300);
      await page2.goto(`${f.svc.base}/login`); await submitLogin(page2, fast.name, "wrong-password"); await page2.waitForLoadState(); await sleep(400);
      const l = await lockOf(fast); after.push([l.disabled, l.numFailures]);
    }
    await ctx2.close();
    console.log("L4 after a quick lock, single failures after each expiry [locked, count]:", JSON.stringify(after));
    assert.deepEqual(after, [[false, 3], [false, 4], [true, 5], [true, 6]]);
  } finally { await adminJson(`/${f.REALM}`, { method: "PUT", body: JSON.stringify({ waitIncrementSeconds: 60 }) }); }
  const q = await f.person("quick"), ms = await quickFailures(q.name), l = await lockOf(q);
  console.log(`L4 two failures ${ms.toFixed(0)} ms apart: locked ${l.disabled}, failures ${l.numFailures}`);
  assert.ok(ms < 1000, `the machine was too slow for this check (${ms.toFixed(0)} ms)`);
  assert.deepEqual([l.disabled, l.numFailures], [true, 2], "quickLoginCheckMilliSeconds (default 1000) locks for a minute long before failureFactor");
});

test("K1-K6 what Keycloak's own tables hold for the realm: plain TOTP seed, keys and client secret (recorded finding; format and equality checks only)", async () => {
  const otp = (await kdb.query("select secret_data from credential where user_id = $1 and type = 'otp'", [victim.sub])).rows;
  assert.equal(otp.length, 1);
  const bits = [...victim.secret].map((c) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0")).join("");
  const seed = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2))).toString("utf8");
  const k1 = JSON.parse(otp[0].secret_data).value === seed;
  console.log(`K1 TOTP seed stored equal to the issued seed (readable to anyone who reads the table): ${k1}`);
  // Recorded finding: conflicts with "TOTP tohumları (şifreli)" in ARCHITECTURE-HYPOTHESES (local secrets line).
  // With the extension and file-held keys of the K2 trial (KC_FILE_KEYS) the opposite must hold for K1 and K3.
  const trial = !!process.env.KC_FILE_KEYS;
  assert.equal(k1, !trial);
  if (trial) assert.match(otp[0].secret_data, /"otpenc\.v1\./);

  const pw = JSON.parse((await kdb.query("select secret_data from credential where user_id = $1 and type = 'password'", [victim.sub])).rows[0].secret_data);
  assert.deepEqual(Object.keys(pw).sort(), ["additionalParameters", "salt", "value"], "K2 hash and salt in one row, no separate pepper");

  const keys = (await kdb.query(`select c.provider_id, x.name, x.value from component c join component_config x on x.component_id = c.id
    where c.realm_id = $1 and c.provider_type = 'org.keycloak.keys.KeyProvider'`, [realmId])).rows.filter((r) => /privateKey|secret$/i.test(r.name));
  const k3 = keys.map((r) => `${r.provider_id}.${r.name}=${/^[A-Za-z0-9+/=_-]{40,}$/.test(r.value)}`);
  console.log("K3 key material rows in the realm component table, plain encoding:", k3.join(", "));
  if (trial) assert.equal(keys.length, 0);
  else assert.ok(keys.length >= 2 && keys.every((r) => /^[A-Za-z0-9+/=_-]{40,}$/.test(r.value)), "recorded finding: signing and encryption keys sit in the table in plain encoding");

  const client = (await kdb.query("select secret from client where realm_id = $1 and client_id = 'svc'", [realmId])).rows[0];
  assert.equal(client?.secret === f.svcSecret, true, "K4 recorded finding: the confidential client's secret is stored as issued");

  const offline = (await kdb.query("select count(*)::int n from offline_user_session where realm_id = $1 and user_id = $2", [realmId, victim.sub])).rows[0].n;
  const events = (await kdb.query("select count(*)::int n from event_entity where realm_id = $1", [realmId])).rows[0].n;
  console.log(`K5 persisted session rows of the person: ${offline}; K6 stored events in the realm: ${events}`);
  assert.ok(offline >= 1, "K5 sessions are persisted in the database (they survive a restart and travel with a database copy)");
  assert.ok(events > 0, "K6 events are stored");
});

test("S1 our session ends with Keycloak's idle timeout even while the person keeps using our service (recorded finding)", async () => {
  await adminJson(`/${f.REALM}`, { method: "PUT", body: JSON.stringify({ ssoSessionIdleTimeout: 60 }) });
  const p = await f.person("idle"); await f.member(p, f.A, "member");
  const s = await f.signIn(p), t0 = Date.now();
  let status = 200, at = 0;
  while (Date.now() - t0 < 150_000) {
    status = (await f.orders(s.cookie)).status; at = (Date.now() - t0) / 1000;
    if (status !== 200) break;
    await sleep(5000); // an active person: a request every 5 seconds
  }
  const kcSessions = (await adminJson<unknown[]>(`/${f.REALM}/users/${p.sub}/sessions`)).length;
  console.log(`S1 Keycloak idle 60 s: our session answered ${status} at ${at.toFixed(0)} s; Keycloak sessions left: ${kcSessions}`);
  // Our server does not refresh Keycloak's session while the person works, so Keycloak ends it at its idle limit and the
  // synchroniser then ends ours. With the configured 1800 s this means sign-out after about 30 minutes of active use
  // (inferred from this 60 s run, not measured at 1800 s).
  assert.equal(status, 401);
  assert.ok(at >= 55 && at <= 130, `ended near the Keycloak idle limit (${at.toFixed(0)} s)`);
  assert.equal(kcSessions, 0);
});
