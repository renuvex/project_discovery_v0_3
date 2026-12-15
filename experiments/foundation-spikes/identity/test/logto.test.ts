// Identity experiment round 2: Logto OSS 1.47.0 (local, PostgreSQL 18), time-boxed to the critical criteria.
// Setup (once): node --env-file=../.env logto-setup.mjs   (console admin + machine-to-machine app, local only)
// Run: node --env-file=../.env --test --test-concurrency=1 test/logto.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createPublicKey, randomBytes, verify } from "node:crypto";
import { execFileSync } from "node:child_process";
import type { Browser, Page } from "playwright-core";
import { REDIRECT, b64url, launch, nextStep, pkce, startCallbackServer, totp, waitCallback } from "./kc-lib.ts";
import { LOGTO, mgmt } from "./logto-lib.ts";

const run = randomBytes(3).toString("hex");
const PW = "correct-horse-battery-staple"; // synthetic fixture
let browser: Browser, stopCallbacks: () => Promise<void>;
let web: { id: string; secret: string };
const created: { users: string[]; apps: string[] } = { users: [], apps: [] };
let originalExp: any;

async function verifyLogtoJwt(token: string, audience: string, nonce?: string) {
  const [h, p, s] = token.split(".");
  const header = JSON.parse(Buffer.from(h, "base64url").toString());
  const jwks: any = await (await fetch(`${LOGTO}/oidc/jwks`)).json();
  const jwk = jwks.keys.find((k: any) => k.kid === header.kid);
  if (!jwk) throw new Error("unknown kid");
  const hash = { ES256: "SHA256", ES384: "SHA384", ES512: "SHA512", RS256: "RSA-SHA256" }[header.alg as string];
  if (!hash) throw new Error(`alg ${header.alg} not allowed`);
  const ok = verify(hash.startsWith("RSA") ? hash : hash, Buffer.from(`${h}.${p}`), { key: createPublicKey({ key: jwk, format: "jwk" }), dsaEncoding: "ieee-p1363" }, Buffer.from(s, "base64url"));
  if (!ok) throw new Error("bad signature");
  const c = JSON.parse(Buffer.from(p, "base64url").toString());
  if (c.iss !== `${LOGTO}/oidc`) throw new Error(`iss ${c.iss}`);
  const aud = Array.isArray(c.aud) ? c.aud : [c.aud];
  if (!aud.includes(audience)) throw new Error(`aud ${aud}`);
  if (nonce !== undefined && c.nonce !== nonce) throw new Error("nonce");
  return { header, claims: c };
}

function authRequest(extra: Record<string, string> = {}) {
  const { verifier, challenge } = pkce();
  const state = b64url(randomBytes(16)), nonce = b64url(randomBytes(16));
  const q = new URLSearchParams({ client_id: web.id, redirect_uri: REDIRECT, response_type: "code", scope: "openid offline_access", prompt: "consent",
    state, nonce, code_challenge: challenge, code_challenge_method: "S256", ...extra });
  return { url: `${LOGTO}/oidc/auth?${q}`, state, nonce, verifier };
}
async function token(body: Record<string, string>) {
  const r = await fetch(`${LOGTO}/oidc/token`, { method: "POST", body: new URLSearchParams({ client_id: web.id, client_secret: web.secret, ...body }) });
  return { status: r.status, json: await r.json() as any };
}
async function createUser(username: string, password = PW) {
  const r = await mgmt("/users", { method: "POST", body: JSON.stringify({ username, password }) });
  if (r.status !== 200) throw new Error(`user ${r.status} ${JSON.stringify(r.body)}`);
  created.users.push(r.body.id);
  return r.body.id as string;
}
const text = async (page: Page) => (await page.locator("body").innerText()).replace(/\s+/g, " ");
async function signIn(page: Page, username: string, password = PW) {
  await page.fill("input[name=identifier]", username);
  await page.fill("input[name=password]", password);
  await page.getByRole("button", { name: /^sign in$/i }).click();
}

before(async () => {
  stopCallbacks = await startCallbackServer();
  originalExp = (await mgmt("/sign-in-exp")).body;
  const app = await mgmt("/applications", { method: "POST", body: JSON.stringify({ name: `spike-web-${run}`, type: "Traditional",
    oidcClientMetadata: { redirectUris: [REDIRECT], postLogoutRedirectUris: [] } }) });
  created.apps.push(app.body.id);
  const secrets = (await mgmt(`/applications/${app.body.id}/secrets`)).body;
  web = { id: app.body.id, secret: secrets[0].value };
  browser = await launch();
});

after(async () => {
  await browser?.close();
  await stopCallbacks?.();
  if (originalExp) await mgmt("/sign-in-exp", { method: "PATCH", body: JSON.stringify({ mfa: originalExp.mfa, passwordPolicy: originalExp.passwordPolicy }) });
  for (const u of created.users) await mgmt(`/users/${u}`, { method: "DELETE" });
  for (const a of created.apps) await mgmt(`/applications/${a}`, { method: "DELETE" });
});

test("Logto authorization code + PKCE: state echoed, signed id_token (alg recorded) with nonce/aud/iss, code single use, PKCE checks", async () => {
  await createUser(`lcode${run}`);
  const ctx = await browser.newContext({ locale: "en-US" });
  try {
    const page = await ctx.newPage();
    const req = authRequest();
    await page.goto(req.url);
    await signIn(page, `lcode${run}`);
    const cb = await waitCallback(req.state);
    console.log(`Logto callback params: ${[...cb.searchParams.keys()].join(",")}`);
    const t = await token({ grant_type: "authorization_code", code: cb.searchParams.get("code")!, redirect_uri: REDIRECT, code_verifier: req.verifier });
    assert.equal(t.status, 200, JSON.stringify(t.json));
    const { header, claims } = await verifyLogtoJwt(t.json.id_token, web.id, req.nonce);
    console.log(`Logto id_token alg=${header.alg}, auth_time=${!!claims.auth_time}, acr=${claims.acr}, amr=${JSON.stringify(claims.amr)}`);
    await assert.rejects(verifyLogtoJwt(t.json.id_token, web.id, "other"), /nonce/);
    const reuse = await token({ grant_type: "authorization_code", code: cb.searchParams.get("code")!, redirect_uri: REDIRECT, code_verifier: req.verifier });
    assert.equal(reuse.status, 400, "code single use");
    // Wrong verifier
    const r2 = authRequest();
    await page.goto(r2.url);
    const cb2 = await waitCallback(r2.state, 8000).catch(async () => { await signIn(page, `lcode${run}`); return waitCallback(r2.state); });
    const bad = await token({ grant_type: "authorization_code", code: cb2.searchParams.get("code")!, redirect_uri: REDIRECT, code_verifier: req.verifier });
    assert.equal(bad.status, 400, "wrong PKCE verifier refused");
    // No PKCE at all for a confidential client: recorded (Logto may require it)
    const noPkce = authRequest(); const u = new URL(noPkce.url); u.searchParams.delete("code_challenge"); u.searchParams.delete("code_challenge_method");
    await page.goto(u.toString());
    const cb3 = await waitCallback(noPkce.state, 6000).catch(() => null);
    console.log(`Logto without PKCE: ${cb3 ? (cb3.searchParams.get("error") ?? "code issued") : `no redirect (${(await text(page)).slice(0, 80)})`}`);
  } finally { await ctx.close(); }
});

test("Logto K2 password policy (length 15–64, no composition, user-info and repetition checks; breached-password check calls an external service: not enabled)", async () => {
  const p = await mgmt("/sign-in-exp", { method: "PATCH", body: JSON.stringify({ passwordPolicy: {
    length: { min: 15, max: 64 }, characterTypes: { min: 1 }, rejects: { pwned: false, repetitionAndSequence: true, userInfo: true, words: [] } } }) });
  assert.equal(p.status, 200, JSON.stringify(p.body));
  // The Management API bypasses the sign-in experience policy; the policy applies in the end-user flows.
  const api = await mgmt("/users", { method: "POST", body: JSON.stringify({ username: `lshort${run}`, password: "short" }) });
  console.log(`Management API user with a 5-character password: ${api.status}`);
  if (api.status === 200) created.users.push(api.body.id);
  // End-user registration enforces the policy.
  await mgmt("/sign-in-exp", { method: "PATCH", body: JSON.stringify({ signInMode: "SignInAndRegister" }) });
  const ctx = await browser.newContext({ locale: "en-US" });
  try {
    const page = await ctx.newPage();
    const req = authRequest({ first_screen: "register" });
    await page.goto(req.url);
    await page.fill("input[name=identifier]", `lreg${run}`);
    await page.getByRole("button", { name: /create account|continue|register/i }).first().click();
    await page.waitForSelector("input[name=newPassword], input[type=password]", { timeout: 10000 });
    const tryPw = async (pw: string) => {
      const inputs = page.locator("input[type=password]");
      for (let i = 0; i < await inputs.count(); i++) await inputs.nth(i).fill(pw);
      await page.getByRole("button", { name: /save|continue|create/i }).first().click();
      await page.waitForTimeout(1200);
      return text(page);
    };
    assert.match(await tryPw("short-pass-1"), /at least 15|minimum of 15|15 characters/i);
    assert.match(await tryPw("aaaaaaaaaaaaaaaaaaaa"), /repeat|sequen/i);
    const ok = await tryPw("anotherlowercasepassword");
    assert.ok(!/at least|repeat|sequen|contain/i.test(ok), `accepted without composition rule: ${ok.slice(0, 120)}`);
    const u = (await mgmt(`/users?search=lreg${run}`)).body;
    for (const x of u) created.users.push(x.id);
  } finally { await ctx.close(); }
});

test("Logto K3 mandatory MFA: TOTP binding required before the first code; then password alone is not enough; code reuse; backup code single use", async () => {
  const p = await mgmt("/sign-in-exp", { method: "PATCH", body: JSON.stringify({ mfa: { factors: ["Totp", "BackupCode"], policy: "Mandatory" } }) });
  assert.equal(p.status, 200, JSON.stringify(p.body));
  await createUser(`lmfa${run}`);
  const ctx = await browser.newContext({ locale: "en-US" });
  let secret = "", backup: string[] = [];
  try {
    const page = await ctx.newPage();
    const req = authRequest();
    await page.goto(req.url);
    await signIn(page, `lmfa${run}`);
    await page.waitForURL(/mfa-binding|totp/i, { timeout: 15000 });
    assert.equal(await waitCallback(req.state, 1500).then(() => "code", () => "none"), "none", "no code before MFA binding");
    const body = await text(page);
    secret = (/([A-Z2-7]{16,})/.exec(body.replace(/\s/g, "")) ?? [])[1] ?? "";
    if (!secret) { await page.getByText(/can.?t scan|copy key|manually/i).first().click().catch(() => {}); secret = (/([A-Z2-7]{16,})/.exec((await text(page)).replace(/\s/g, "")) ?? [])[1] ?? ""; }
    assert.ok(secret, `TOTP key visible: ${body.slice(0, 160)}`);
    const code = totp(secret);
    const boxes = page.locator("input[name^=totp], input[inputmode=numeric]");
    if (await boxes.count() >= 6) for (let i = 0; i < 6; i++) await boxes.nth(i).fill(code[i]); else await page.keyboard.type(code);
    await page.waitForTimeout(1500);
    const after = await text(page);
    backup = [...after.matchAll(/\b([a-z0-9]{10})\b/g)].map((m) => m[1]);
    if (/backup/i.test(after)) await page.getByRole("button", { name: /continue|done|got it/i }).first().click();
    await waitCallback(req.state);
  } finally { await ctx.close(); }
  console.log(`Logto backup codes shown: ${backup.length}`);
  const attempt = async (fill: (page: Page) => Promise<void>) => {
    const c = await browser.newContext({ locale: "en-US" });
    try {
      const page = await c.newPage();
      const req = authRequest();
      await page.goto(req.url);
      await signIn(page, `lmfa${run}`);
      await page.waitForURL(/verification|mfa/i, { timeout: 15000 });
      assert.equal(await waitCallback(req.state, 1000).then(() => "code", () => "none"), "none", "password alone gives no code");
      await fill(page);
      return await waitCallback(req.state, 5000).then(() => true, () => false);
    } finally { await c.close(); }
  };
  const typeCode = (code: string) => async (page: Page) => {
    const boxes = page.locator("input[name^=totp], input[inputmode=numeric]");
    if (await boxes.count() >= 6) for (let i = 0; i < 6; i++) await boxes.nth(i).fill(code[i]); else await page.keyboard.type(code);
  };
  await nextStep();
  const code = totp(secret);
  assert.equal(await attempt(typeCode(code)), true, "fresh code accepted");
  const reused = await attempt(typeCode(code));
  console.log(`Logto TOTP reuse within the window: ${reused ? "ACCEPTED" : "rejected"}`);
  assert.equal(reused, false, "the same TOTP code must not be accepted twice");
  if (backup.length) {
    const useBackup = (b: string) => async (page: Page) => {
      await page.getByText(/backup code|another method|try another/i).first().click();
      if (await page.getByText(/backup code/i).count()) await page.getByText(/backup code/i).last().click().catch(() => {});
      await page.fill("input[name=code], input[type=text]", b);
      await page.getByRole("button", { name: /continue|verify/i }).first().click();
    };
    assert.equal(await attempt(useBackup(backup[0])), true, "backup code works once");
    assert.equal(await attempt(useBackup(backup[0])), false, "backup code is single use");
  }
});

test("Logto K11: refresh token rotation and reuse; suspending the user stops refresh", async () => {
  await mgmt("/sign-in-exp", { method: "PATCH", body: JSON.stringify({ mfa: { factors: [], policy: "UserControlled" } }) });
  const uid = await createUser(`lref${run}`);
  const ctx = await browser.newContext({ locale: "en-US" });
  let t: any;
  try {
    const page = await ctx.newPage();
    const req = authRequest();
    await page.goto(req.url);
    await signIn(page, `lref${run}`);
    if (await page.getByRole("button", { name: /authorize|continue|allow/i }).count()) await page.getByRole("button", { name: /authorize|continue|allow/i }).first().click();
    const cb = await waitCallback(req.state);
    t = (await token({ grant_type: "authorization_code", code: cb.searchParams.get("code")!, redirect_uri: REDIRECT, code_verifier: req.verifier })).json;
  } finally { await ctx.close(); }
  assert.ok(t.refresh_token, "refresh token issued (offline_access)");
  const r2 = await token({ grant_type: "refresh_token", refresh_token: t.refresh_token });
  assert.equal(r2.status, 200);
  const reuse = await token({ grant_type: "refresh_token", refresh_token: t.refresh_token });
  const newest = await token({ grant_type: "refresh_token", refresh_token: r2.json.refresh_token ?? t.refresh_token });
  console.log(`Logto refresh: rotated=${!!r2.json.refresh_token && r2.json.refresh_token !== t.refresh_token}, old reuse=${reuse.status}, newest after reuse=${newest.status}`);
  // With rotation switched on for the application (customClientMetadata.rotateRefreshToken).
  const appRep = (await mgmt(`/applications/${web.id}`)).body;
  const upd = await mgmt(`/applications/${web.id}`, { method: "PATCH", body: JSON.stringify({ customClientMetadata: { ...(appRep.customClientMetadata ?? {}), rotateRefreshToken: true } }) });
  assert.equal(upd.status, 200, JSON.stringify(upd.body));
  const s1 = await token({ grant_type: "refresh_token", refresh_token: newest.json.refresh_token ?? r2.json.refresh_token ?? t.refresh_token });
  const s2 = s1.status === 200 && s1.json.refresh_token ? await token({ grant_type: "refresh_token", refresh_token: s1.json.refresh_token }) : null;
  const oldAgain = s1.json.refresh_token ? await token({ grant_type: "refresh_token", refresh_token: s1.json.refresh_token }) : null;
  console.log(`Logto with rotateRefreshToken=true: first=${s1.status}, rotated=${!!s1.json.refresh_token}, next=${s2?.status}, old reuse=${oldAgain?.status}`);
  await mgmt(`/users/${uid}/is-suspended`, { method: "PATCH", body: JSON.stringify({ isSuspended: true }) });
  const latest = s2?.json?.refresh_token ?? s1.json.refresh_token ?? (newest.status === 200 ? (newest.json.refresh_token ?? r2.json.refresh_token) : r2.json.refresh_token);
  const afterSuspend = await token({ grant_type: "refresh_token", refresh_token: latest });
  console.log(`Logto refresh after suspension: ${afterSuspend.status}`);
  assert.notEqual(afterSuspend.status, 200, "a suspended user cannot refresh");
});

test("Logto K15a: what an export from our own PostgreSQL would contain (fields recorded, values never printed)", () => {
  const q = (sql: string) => execFileSync("docker", ["exec", "foundation-spikes-spike-pg-1", "psql", "-U", "spike", "-d", "logto", "-tAc", sql], { encoding: "utf8" }).trim();
  const method = q(`select string_agg(distinct password_encryption_method::text, ',') from users where username like 'l%${run}'`);
  const mfa = q(`select string_agg(distinct (select string_agg(distinct x->>'type', '/') from jsonb_array_elements(mfa_verifications) x), ',') from users where username = 'lmfa${run}'`);
  const totpShape = q(`select (select string_agg(k, '/' order by k) from jsonb_object_keys((select x from jsonb_array_elements(mfa_verifications) x where x->>'type'='Totp' limit 1)) k) from users where username = 'lmfa${run}'`);
  const totpPlainBase32 = q(`select (select x->>'key' from jsonb_array_elements(mfa_verifications) x where x->>'type'='Totp' limit 1) ~ '^[A-Z2-7]+$' from users where username = 'lmfa${run}'`);
  console.log(`Logto export fields: password_encryption_method=${method}; mfa types=${mfa}; TOTP entry keys=${totpShape}; TOTP key stored as plain base32=${totpPlainBase32}`);
  assert.ok(method.length > 0);
});
