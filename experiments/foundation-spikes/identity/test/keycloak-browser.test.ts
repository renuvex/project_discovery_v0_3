// Identity experiment round 2: Keycloak 26.8.2 through the browser (authorization code + PKCE), as a product would use
// it. Covers the criteria the first round left NOT TESTED: K2 (full password rules), K3 (browser enrolment), K4, K5,
// K7a, K8, K10, K11 (refresh), K14, K15a–d and passkeys (virtual authenticator only).
// Run: node --env-file=../.env --test --test-concurrency=1 test/keycloak-browser.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import type { Browser } from "playwright-core";
import {
  KC, REDIRECT, admin, adminJson, authRequest, createClient, createRealm, createUser, exchange, launch, linkIn, newPage,
  nextStep, smtpSink, startCallbackServer, submitLogin, waitCallback, tokenRequest, totp, verifyJwt, virtualAuthenticator, type Mail,
} from "./kc-lib.ts";

const run = randomBytes(3).toString("hex");
const REALM = `kcb-${run}`;
const SMTP_PORT = 2525;
let browser: Browser;
let web: { clientId: string; id: string; secret: string };
let smtp: { mails: Mail[]; close: () => Promise<void> };
let stopCallbacks: () => Promise<void>;
const PW = "correct-horse-battery-staple"; // synthetic fixture

async function flowExecutions(flow: string) {
  return adminJson<any[]>(`/${REALM}/authentication/flows/${encodeURIComponent(flow)}/executions`);
}
async function setRequirement(flow: string, displayName: string, requirement: string) {
  const e = (await flowExecutions(flow)).find((x) => x.displayName === displayName);
  assert.ok(e, `${flow}: ${displayName}`);
  await adminJson(`/${REALM}/authentication/flows/${encodeURIComponent(flow)}/executions`, { method: "PUT", body: JSON.stringify({ ...e, requirement }) });
}

before(async () => {
  smtp = await smtpSink(SMTP_PORT);
  stopCallbacks = await startCallbackServer();
  // Synthetic leaked-password list inside the container (Keycloak reads it from data/password-blacklists).
  execFileSync("docker", ["exec", "foundation-spikes-keycloak-1", "sh", "-c",
    "mkdir -p /opt/keycloak/data/password-blacklists && printf 'correct-horse-battery-staple-leaked\\nsummer-holiday-2026-password\\n' > /opt/keycloak/data/password-blacklists/spike-leaked.txt"]);
  await createRealm(REALM, {
    passwordPolicy: "length(15) and maxLength(64) and notUsername and notEmail and passwordBlacklist(spike-leaked.txt)",
    bruteForceProtected: true, failureFactor: 5, waitIncrementSeconds: 60, maxFailureWaitSeconds: 900, permanentLockout: false,
    otpPolicyType: "totp", otpPolicyAlgorithm: "HmacSHA1", otpPolicyDigits: 6, otpPolicyPeriod: 30, otpPolicyLookAheadWindow: 1, otpPolicyCodeReusable: false,
    webAuthnPolicyPasswordlessUserVerificationRequirement: "required", webAuthnPolicyPasswordlessRpId: "localhost",
    webAuthnPolicyPasswordlessPasskeysEnabled: true, // resident key: default "required"
    webAuthnPolicyUserVerificationRequirement: "required", webAuthnPolicyRpId: "localhost",
    internationalizationEnabled: true, supportedLocales: ["en", "tr"], defaultLocale: "en",
    smtpServer: { host: "host.docker.internal", port: String(SMTP_PORT), from: "identity@example.test", fromDisplayName: "Spike", auth: "false", ssl: "false", starttls: "false" },
    eventsListeners: ["jboss-logging", "email"], eventsEnabled: true,
    revokeRefreshToken: true, refreshTokenMaxReuse: 0, ssoSessionIdleTimeout: 1800, accessTokenLifespan: 300,
  });
  // A copy of the browser flow with WebAuthn and recovery codes as second-factor alternatives to OTP.
  await adminJson(`/${REALM}/authentication/flows/browser/copy`, { method: "POST", body: JSON.stringify({ newName: "spike-browser" }) });
  for (const name of ["WebAuthn Authenticator", "Recovery Authentication Code Form"]) await setRequirement("spike-browser", name, "ALTERNATIVE");
  await adminJson(`/${REALM}`, { method: "PUT", body: JSON.stringify({ browserFlow: "spike-browser" }) });
  const c = await createClient(REALM, "web");
  web = { clientId: "web", ...c };
  // Audience of our API in access tokens (checked by the integrated service).
  await adminJson(`/${REALM}/clients/${c.id}/protocol-mappers/models`, { method: "POST", body: JSON.stringify({
    name: "api-audience", protocol: "openid-connect", protocolMapper: "oidc-audience-mapper",
    config: { "included.custom.audience": "spike-api", "access.token.claim": "true", "id.token.claim": "false", "introspection.token.claim": "true" } }) });
  browser = await launch();
});

after(async () => {
  await browser?.close();
  await smtp?.close();
  await stopCallbacks?.();
  if (process.env.KEEP_REALM !== "1") for (const r of [REALM, `idp-${run}`]) await admin(`/${r}`, { method: "DELETE" });
});

async function browserLogin(username: string, password: string, extra: Record<string, string> = {}) {
  const ctx = await browser.newContext();
  const { page, callback } = await newPage(ctx);
  const req = authRequest(REALM, "web", extra);
  await page.goto(req.url);
  await submitLogin(page, username, password);
  return { ctx, page, callback, req };
}

test("authorization code + PKCE: state and RFC 9207 iss returned, signed id_token with nonce/aud/iss, our API audience, code single use", async () => {
  await createUser(REALM, "u-code", PW);
  const { ctx, callback, req } = await browserLogin("u-code", PW);
  try {
    const cb = await callback(req.state);
    assert.equal(cb.searchParams.get("state"), req.state);
    assert.equal(cb.searchParams.get("iss"), `${KC}/realms/${REALM}`, "issuer in the authorization response (mix-up defence)");
    const code = cb.searchParams.get("code")!;
    const t = await exchange(REALM, web, code, req.verifier);
    assert.equal(t.status, 200, JSON.stringify(t.json));
    const id = await verifyJwt(t.json.id_token, { realm: REALM, audience: "web", nonce: req.nonce });
    assert.ok(id.auth_time, "auth_time present");
    const at = await verifyJwt(t.json.access_token, { realm: REALM, audience: "spike-api" });
    assert.equal(at.azp, "web");
    await assert.rejects(verifyJwt(t.json.id_token, { realm: REALM, audience: "web", nonce: "other-nonce" }), /nonce/);
    await assert.rejects(verifyJwt(t.json.access_token, { realm: REALM, audience: "another-api" }), /aud/);
    await assert.rejects(verifyJwt(t.json.id_token, { realm: REALM, audience: "web", issuer: `${KC}/realms/other` }), /iss/);
    const reuse = await exchange(REALM, web, code, req.verifier);
    assert.equal(reuse.status, 400, "authorization code is single use");
  } finally { await ctx.close(); }
});

test("PKCE and redirect URI are enforced: missing or plain challenge, wrong verifier, unregistered redirect", async () => {
  await createUser(REALM, "u-pkce", PW);
  // Missing PKCE
  const ctx = await browser.newContext();
  try {
    const { page, callback } = await newPage(ctx);
    const noPkce = authRequest(REALM, "web");
    const u = new URL(noPkce.url); u.searchParams.delete("code_challenge"); u.searchParams.delete("code_challenge_method");
    await page.goto(u.toString());
    const cb = await callback(noPkce.state);
    assert.equal(cb.searchParams.get("error"), "invalid_request", cb.toString());
    // plain method
    const plainReq = authRequest(REALM, "web");
    const plain = new URL(plainReq.url); plain.searchParams.set("code_challenge_method", "plain");
    await page.goto(plain.toString());
    assert.equal((await callback(plainReq.state)).searchParams.get("error"), "invalid_request");
    // Unregistered redirect: Keycloak shows an error page and never redirects there.
    const evil = new URL(authRequest(REALM, "web").url); evil.searchParams.set("redirect_uri", `${REDIRECT}/../evil`);
    await page.goto(evil.toString());
    assert.match(await page.content(), /Invalid parameter: redirect_uri|redirect_uri/i);
  } finally { await ctx.close(); }
  // Wrong verifier
  const { ctx: c2, callback, req } = await browserLogin("u-pkce", PW);
  try {
    const code = (await callback(req.state)).searchParams.get("code")!;
    const bad = await exchange(REALM, web, code, req.verifier.slice(0, -2) + "xx");
    assert.equal(bad.status, 400);
    assert.equal(bad.json.error, "invalid_grant");
  } finally { await c2.close(); }
});

async function setPassword(id: string, value: string) {
  const r = await admin(`/${REALM}/users/${id}/reset-password`, { method: "PUT", body: JSON.stringify({ type: "password", value, temporary: false }) });
  return { status: r.status, body: r.status === 204 ? "" : await r.text() };
}

test("K2 password rules: length 15–64, no composition rule, leaked-list check, not username/e-mail; account throttling after failures", async () => {
  const id = await createUser(REALM, "u-pw", null);
  assert.match((await setPassword(id, "short-password")).body, /invalidPasswordMinLength/);
  assert.match((await setPassword(id, "x".repeat(65))).body, /invalidPasswordMaxLength/);
  assert.equal((await setPassword(id, "a".repeat(64))).status, 204, "64 characters accepted");
  // Note: "alllowercaseonly" was rejected as leaked although it is not in the list: Keycloak's list check is a Bloom
  // filter, so false positives (safe direction) occur, observed with a 2-entry synthetic list.
  const lower = await setPassword(id, "anotherlowercasepassword");
  assert.equal(lower.status, 204, `no composition rule (NIST 800-63B): ${lower.body}`);
  assert.equal((await setPassword(id, "çok uzun türkçe parola ğüşiöç")).status, 204, "Unicode and spaces accepted");
  assert.match((await setPassword(id, "correct-horse-battery-staple-leaked")).body, /invalidPasswordBlacklisted/);
  assert.match((await setPassword(id, "u-pw@example.test")).body, /invalidPasswordNotEmail/);
  // Throttling: after 5 wrong passwords the account is temporarily locked, also for the right password.
  await setPassword(id, PW);
  const ctx = await browser.newContext();
  try {
    const { page } = await newPage(ctx);
    for (let i = 0; i < 5; i++) { await page.goto(authRequest(REALM, "web").url); await submitLogin(page, "u-pw", `wrong-password-${i}-xxxxxx`); }
    const req = authRequest(REALM, "web");
    await page.goto(req.url);
    await submitLogin(page, "u-pw", PW);
    assert.ok(page.url().includes("/login-actions/") || page.url().includes("/auth"), "still on the login page");
    const st = await adminJson(`/attack-detection/brute-force/users/${id}`.replace("/attack", `/${REALM}/attack`));
    assert.equal(st.disabled, true, JSON.stringify(st));
  } finally { await ctx.close(); }
});

async function enrolTotp(username: string): Promise<{ secret: string; state: string }> {
  await createUser(REALM, username, PW, { requiredActions: ["CONFIGURE_TOTP"] });
  const { ctx, page, req } = await browserLogin(username, PW);
  try {
    await page.waitForSelector("#kc-totp-secret-qr-code, #mode-manual, #kc-totp-secret-key", { timeout: 10000 });
    if (await page.locator("#mode-manual").count()) await page.click("#mode-manual");
    const secret = (await page.locator("#kc-totp-secret-key").innerText()).replace(/\s+/g, "");
    assert.ok(/^[A-Z2-7]+$/.test(secret), "manual secret shown");
    assert.ok(!page.url().startsWith(REDIRECT), "no code before enrolment completes");
    await page.fill("#totp", totp(secret));
    await page.click("#saveTOTPBtn");
    const cb = await waitCallback(req.state);
    assert.ok(cb.searchParams.get("code"));
    return { secret, state: req.state };
  } finally { await ctx.close(); }
}

async function otpAttempt(username: string, code: string): Promise<boolean> {
  const { ctx, page, req } = await browserLogin(username, PW);
  try {
    await page.waitForSelector("#otp", { timeout: 10000 });
    await page.fill("#otp", code);
    await page.click("#kc-login");
    return await waitCallback(req.state, 4000).then(() => true, () => false);
  } finally { await ctx.close(); }
}

test("K3 browser MFA enrolment: required TOTP blocks the code until enrolment; then password alone is not enough; reuse and concurrent reuse rejected", async () => {
  const { secret } = await enrolTotp("u-totp");
  // Password alone: the OTP form is shown, no callback.
  const { ctx, page, req } = await browserLogin("u-totp", PW);
  await page.waitForSelector("#otp", { timeout: 10000 });
  assert.equal(await waitCallback(req.state, 2000).then(() => "code", () => "none"), "none");
  await ctx.close();
  await nextStep();
  const code = totp(secret);
  assert.equal(await otpAttempt("u-totp", code), true, "fresh code accepted");
  assert.equal(await otpAttempt("u-totp", code), false, "same code rejected");
  await nextStep();
  const fresh = totp(secret);
  // Two browsers submit the same fresh code at the same time.
  const prep = async () => { const s = await browserLogin("u-totp", PW); await s.page.waitForSelector("#otp"); await s.page.fill("#otp", fresh); return s; };
  const [a, b] = await Promise.all([prep(), prep()]);
  await Promise.all([a.page.click("#kc-login"), b.page.click("#kc-login")]);
  const ok = await Promise.all([waitCallback(a.req.state, 5000).then(() => 1, () => 0), waitCallback(b.req.state, 5000).then(() => 1, () => 0)]);
  await a.ctx.close(); await b.ctx.close();
  console.log(`concurrent use of one TOTP code: ${ok[0] + ok[1]} of 2 accepted`);
  assert.equal(ok[0] + ok[1], 1, "a code is accepted exactly once, also under concurrency");
});

test("K4 recovery codes: enrolment in the browser; a code signs in once and only once", async () => {
  await createUser(REALM, "u-rec", PW, { requiredActions: ["CONFIGURE_RECOVERY_AUTHN_CODES"] });
  const s = await browserLogin("u-rec", PW);
  let codes: string[] = [];
  try {
    await s.page.waitForSelector("#kc-recovery-codes-list", { timeout: 10000 });
    codes = (await s.page.locator("#kc-recovery-codes-list li").allInnerTexts()).map((t) => t.replace(/^\d+:\s*/, "").trim());
    assert.ok(codes.length >= 10, `codes: ${codes.length}`);
    await s.page.check("#kcRecoveryCodesConfirmationCheck");
    await s.page.click("#saveRecoveryAuthnCodesBtn");
    await waitCallback(s.req.state);
  } finally { await s.ctx.close(); }
  const useCode = async (code: string) => {
    const t = await browserLogin("u-rec", PW);
    try {
      await t.page.waitForSelector("#recoveryCodeInput", { timeout: 10000 });
      await t.page.fill("#recoveryCodeInput", code);
      await t.page.click("#kc-login");
      return await waitCallback(t.req.state, 4000).then(() => true, () => false);
    } finally { await t.ctx.close(); }
  };
  assert.equal(await useCode(codes[0]), true);
  assert.equal(await useCode(codes[0]), false, "a recovery code is single use");
});

async function registerPasskey(username: string, uv: boolean, withUser = true) {
  if (withUser) await createUser(REALM, username, PW, { requiredActions: ["webauthn-register-passwordless"] });
  const ctx = await browser.newContext();
  const { page } = await newPage(ctx);
  page.on("dialog", (d) => d.accept(`${username}-key-${randomBytes(2).toString("hex")}`));
  const auth = await virtualAuthenticator(page, uv);
  const req = authRequest(REALM, "web");
  await page.goto(req.url);
  await submitLogin(page, username, PW);
  await page.waitForSelector("#registerWebAuthn", { timeout: 10000 }).catch(async (e) => { console.log(`[debug] after password: ${(await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 300)}`); throw e; });
  await page.click("#registerWebAuthn");
  const done = await waitCallback(req.state, 8000).then(() => true, () => false);
  if (!done) console.log(`[debug] registration not completed: ${page.url().slice(0, 100)} | ${(await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 300)}`);
  return { ctx, page, auth, done };
}

async function passkeyLogin(page: import("playwright-core").Page) {
  await page.context().clearCookies();
  const req = authRequest(REALM, "web");
  await page.goto(req.url);
  // The passkey-enabled login page starts a conditional (autofill) WebAuthn request on load; the virtual authenticator
  // answers it at once, so sign-in may complete without the button. Otherwise use the "Sign in with Passkey" button.
  let cb = await waitCallback(req.state, 3000).catch(() => null);
  if (!cb && (await page.locator("#authenticateWebAuthnButton").count())) {
    await page.click("#authenticateWebAuthnButton", { timeout: 5000 });
    cb = await waitCallback(req.state, 6000).catch(() => null);
  }
  return { cb, req };
}

test("passkey (virtual authenticator): registration in the browser, passwordless sign-in, user verification is required", async () => {
  const ok = await registerPasskey("u-pk", true);
  try {
    assert.equal(ok.done, true, "registration completed");
    const creds = await adminJson<any[]>(`/${REALM}/users/${(await adminJson<any[]>(`/${REALM}/users?username=u-pk&exact=true`))[0].id}/credentials`);
    assert.ok(creds.some((c) => c.type === "webauthn-passwordless"), creds.map((c) => c.type).join(","));
    const { cb, req } = await passkeyLogin(ok.page);
    assert.ok(cb?.searchParams.get("code"), "passwordless sign-in");
    const t = await exchange(REALM, web, cb!.searchParams.get("code")!, req.verifier);
    const id = await verifyJwt(t.json.id_token, { realm: REALM, audience: "web", nonce: req.nonce });
    console.log(`passkey id_token acr=${id.acr} amr=${JSON.stringify(id.amr)}`);
    // The same authenticator without user verification: sign-in is refused.
    await ok.auth.cdp.send("WebAuthn.setUserVerified", { authenticatorId: ok.auth.id, isUserVerified: false });
    assert.equal((await passkeyLogin(ok.page)).cb, null, "UV=false refused");
  } finally { await ok.ctx.close(); }
  // Registration with an authenticator that cannot verify the user is refused.
  const noUv = await registerPasskey("u-pk-nouv", false);
  try { assert.equal(noUv.done, false, "registration without UV refused"); } finally { await noUv.ctx.close(); }
});

test("K4 several authenticators: two passkeys on one account; whether the last strong method can be removed is recorded", async () => {
  const first = await registerPasskey("u-multi", true);
  assert.equal(first.done, true);
  const uid = (await adminJson<any[]>(`/${REALM}/users?username=u-multi&exact=true`))[0].id;
  await adminJson(`/${REALM}/users/${uid}`, { method: "PUT", body: JSON.stringify({ requiredActions: ["webauthn-register-passwordless"] }) });
  const second = await registerPasskey("u-multi", true, false);
  assert.equal(second.done, true, "second passkey registered");
  const creds = await adminJson<any[]>(`/${REALM}/users/${uid}/credentials`);
  assert.equal(creds.filter((c) => c.type === "webauthn-passwordless").length, 2);
  assert.ok((await passkeyLogin(first.page)).cb, "first authenticator signs in");
  const { cb, req } = await passkeyLogin(second.page);
  assert.ok(cb, "second authenticator signs in");
  // Self-service removal through the account API with the user's own token.
  const t = await exchange(REALM, web, cb!.searchParams.get("code")!, req.verifier);
  const acc = (path: string, init: RequestInit = {}) => fetch(`${KC}/realms/${REALM}/account${path}`, { ...init, headers: { authorization: `Bearer ${t.json.access_token}`, accept: "application/json" } });
  const list = await (await acc("/credentials")).json();
  const pk = list.find((x: any) => x.type === "webauthn-passwordless")?.userCredentialMetadatas ?? [];
  const r1 = await acc(`/credentials/${pk[0].credential.id}`, { method: "DELETE" });
  const r2 = await acc(`/credentials/${pk[1].credential.id}`, { method: "DELETE" });
  console.log(`account API removal of passkeys: first=${r1.status}, last=${r2.status}`);
  await first.ctx.close(); await second.ctx.close();
  // Recorded, not asserted as PASS: Keycloak's own rule decides; our service must refuse removing the last strong method.
  assert.ok([204, 400, 403].includes(r2.status));
});

async function fullLogin(username: string, password: string, secret?: string, extra: Record<string, string> = {}) {
  const s = await browserLogin(username, password, extra);
  if (secret) {
    await s.page.waitForSelector("#otp", { timeout: 10000 });
    await s.page.fill("#otp", totp(secret));
    await s.page.click("#kc-login");
  }
  const cb = await waitCallback(s.req.state).catch(async (e) => {
    console.log(`[debug] fullLogin ${username}: ${s.page.url().slice(0, 90)} | ${(await s.page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 250)}`);
    throw e;
  });
  const t = await exchange(REALM, web, cb.searchParams.get("code")!, s.req.verifier);
  assert.equal(t.status, 200, JSON.stringify(t.json));
  return { ...s, tokens: t.json };
}

/** A copy of the reset-credentials flow that verifies the existing OTP before the password can be changed, instead of
 * Keycloak's default "Reset OTP" step (which removes the OTP and lets the e-mail holder enrol a new one). */
async function secureResetFlow(): Promise<string> {
  const name = "spike-reset";
  if ((await adminJson<any[]>(`/${REALM}/authentication/flows`)).some((f) => f.alias === name)) return name;
  await adminJson(`/${REALM}/authentication/flows/${encodeURIComponent("reset credentials")}/copy`, { method: "POST", body: JSON.stringify({ newName: name }) });
  const sub = `${name} Reset - Conditional OTP`;
  await adminJson(`/${REALM}/authentication/flows/${encodeURIComponent(sub)}/executions/execution`, { method: "POST", body: JSON.stringify({ provider: "auth-otp-form" }) });
  const ex = await adminJson<any[]>(`/${REALM}/authentication/flows/${name}/executions`);
  for (const e of ex) {
    if (e.providerId === "reset-otp") await adminJson(`/${REALM}/authentication/flows/${name}/executions`, { method: "PUT", body: JSON.stringify({ ...e, requirement: "DISABLED" }) });
    if (e.providerId === "auth-otp-form") await adminJson(`/${REALM}/authentication/flows/${name}/executions`, { method: "PUT", body: JSON.stringify({ ...e, requirement: "REQUIRED" }) });
  }
  const subflow = ex.find((e) => e.displayName === sub || e.displayName === "Reset - Conditional OTP" || (e.level === 0 && e.authenticationFlow && /Conditional OTP/.test(e.displayName)));
  await adminJson(`/${REALM}/authentication/executions/${subflow.id}/raise-priority`, { method: "POST" }); // before "Reset Password"
  return name;
}

test("K5 default Keycloak reset flow: the e-mail holder sets a new password and enrols an extra OTP without the existing one (MFA bypass) — recorded as FAIL", async () => {
  await adminJson(`/${REALM}`, { method: "PUT", body: JSON.stringify({ resetPasswordAllowed: true }) });
  await enrolTotp("u-reset-default");
  const before = smtp.mails.length;
  const ctx = await browser.newContext({ locale: "en-US" });
  try {
    const { page } = await newPage(ctx);
    const req = authRequest(REALM, "web");
    await page.goto(req.url);
    await page.click("a[href*='reset-credentials']");
    await page.fill("#username", "u-reset-default");
    await page.click("button[type=submit], input[type=submit]");
    for (let i = 0; i < 50 && smtp.mails.length === before; i++) await new Promise((r) => setTimeout(r, 200));
    await page.goto(linkIn(smtp.mails[smtp.mails.length - 1].text)!);
    // No existing factor is asked for: a new TOTP is enrolled by whoever holds the e-mail.
    for (let step = 0; step < 4; step++) {
      if (await page.locator("#password-new").count()) {
        await page.fill("#password-new", "an-entirely-different-passphrase-42");
        await page.fill("#password-confirm", "an-entirely-different-passphrase-42");
        await page.click("button[type=submit], input[type=submit]");
      } else if (await page.locator("#mode-manual, #kc-totp-secret-key").count()) {
        if (await page.locator("#mode-manual").count()) await page.click("#mode-manual");
        const newSecret = (await page.locator("#kc-totp-secret-key").innerText()).replace(/\s+/g, "");
        await page.fill("#totp", totp(newSecret));
        if (await page.locator("#userLabel").count()) await page.fill("#userLabel", "attacker-device");
        await page.click("#saveTOTPBtn");
      }
      if (await waitCallback(req.state, 2500).then(() => true, () => false)) {
        const uid = (await adminJson<any[]>(`/${REALM}/users?username=u-reset-default&exact=true`))[0].id;
        const otps = (await adminJson<any[]>(`/${REALM}/users/${uid}/credentials`)).filter((c) => c.type === "otp").map((c) => c.userLabel ?? "-");
        console.log(`default reset flow: signed in after enrolling a new OTP without the old one; OTP devices now: ${JSON.stringify(otps)}`);
        assert.ok(otps.includes("attacker-device") && otps.length === 2, "an extra OTP device was added by the e-mail holder");
        return;
      }
      console.log(`[debug] default reset step ${step}: ${(await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 400)} @ ${page.url().slice(0, 100)}`);
    }
    assert.fail("default flow did not complete as expected");
  } finally { await ctx.close(); }
});

test("K5 account recovery by e-mail (configured flow): link via our SMTP relay (D-035), existing OTP required, other sessions end, change notified, e-mail in the user's language", async () => {
  const flow = await secureResetFlow();
  await adminJson(`/${REALM}`, { method: "PUT", body: JSON.stringify({ resetPasswordAllowed: true, resetCredentialsFlow: flow }) });
  const { secret } = await enrolTotp("u-reset");
  const uid = (await adminJson<any[]>(`/${REALM}/users?username=u-reset&exact=true`))[0].id;
  const rep = await adminJson(`/${REALM}/users/${uid}`); // a user PUT replaces the profile: send the whole representation
  await adminJson(`/${REALM}/users/${uid}`, { method: "PUT", body: JSON.stringify({ ...rep, attributes: { ...(rep.attributes ?? {}), locale: ["tr"] } }) });
  await nextStep();
  const other = await fullLogin("u-reset", PW, secret); // an existing session on another device
  await other.ctx.close();
  const before = smtp.mails.length;
  const ctx = await browser.newContext({ locale: "en-US" });
  try {
    const { page } = await newPage(ctx);
    const req = authRequest(REALM, "web");
    await page.goto(req.url);
    await page.click("a[href*='reset-credentials']");
    await page.fill("#username", "u-reset");
    await page.click("#kc-form-buttons input[type=submit], #kc-form-buttons button[type=submit], button[type=submit]");
    for (let i = 0; i < 50 && smtp.mails.length === before; i++) await new Promise((r) => setTimeout(r, 200));
    const mail = smtp.mails[smtp.mails.length - 1];
    assert.ok(mail && mail.to.join(",").includes("u-reset@example.test"), "reset e-mail delivered to our relay");
    console.log(`reset e-mail subject (user locale tr): ${mail.subject}`);
    const link = linkIn(mail.text)!;
    assert.ok(link.includes("/login-actions/action-token"), "single-use action link");
    await page.goto(link);
    // MFA is not bypassed by recovery: the existing OTP is asked before the password can be changed.
    await page.waitForSelector("#otp", { timeout: 10000 });
    assert.equal(await page.locator("#password-new").count(), 0, "no password form before the second factor");
    await nextStep();
    await page.fill("#otp", totp(secret));
    await page.click("#kc-login");
    await page.waitForSelector("#password-new", { timeout: 10000 });
    await page.fill("#password-new", "a-new-long-password-after-reset");
    await page.fill("#password-confirm", "a-new-long-password-after-reset");
    // Recorded: "sign out from other devices" is offered but not ticked by default (Keycloak 26.8.2); the user may skip it.
    const box = page.locator("#logout-sessions");
    console.log(`logout-other-sessions checkbox: present=${await box.count() > 0}, checked by default=${(await box.count()) ? await box.isChecked() : "n/a"}`);
    if (await box.count()) await box.check();
    await page.click("input[type=submit], button[type=submit]");
    await waitCallback(req.state).catch(async (e) => { console.log(`[debug] after reset OTP: ${(await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 250)}`); throw e; });
    // The other device's refresh token no longer works.
    const r = await tokenRequest(REALM, { grant_type: "refresh_token", refresh_token: other.tokens.refresh_token, client_id: "web", client_secret: web.secret });
    assert.equal(r.status, 400, "other sessions ended");
    // Reusing the e-mail link fails.
    await page.goto(link);
    assert.match(await page.locator("body").innerText(), /expired|already|geçersiz|süresi|kullanılmış|invalid/i);
  } finally { await ctx.close(); }
  await new Promise((r) => setTimeout(r, 1500));
  const after = smtp.mails.slice(before).map((m) => m.subject);
  console.log(`mails after reset: ${JSON.stringify(after)}`);
  assert.ok(after.length >= 2, "a change notification follows the reset e-mail");
});

test("K11 refresh tokens rotate and a reused one is refused; admin logout ends the session for refresh and introspection", async () => {
  await createUser(REALM, "u-refresh", PW);
  const s = await fullLogin("u-refresh", PW);
  await s.ctx.close();
  const rt1 = s.tokens.refresh_token;
  const r2 = await tokenRequest(REALM, { grant_type: "refresh_token", refresh_token: rt1, client_id: "web", client_secret: web.secret });
  assert.equal(r2.status, 200);
  const reuse = await tokenRequest(REALM, { grant_type: "refresh_token", refresh_token: rt1, client_id: "web", client_secret: web.secret });
  assert.equal(reuse.status, 400, "old refresh token refused");
  const r3 = await tokenRequest(REALM, { grant_type: "refresh_token", refresh_token: r2.json.refresh_token, client_id: "web", client_secret: web.secret });
  console.log(`after reuse attempt, the newest refresh token: ${r3.status}`);
  const uid = (await adminJson<any[]>(`/${REALM}/users?username=u-refresh&exact=true`))[0].id;
  assert.equal((await admin(`/${REALM}/users/${uid}/logout`, { method: "POST" })).status, 204);
  const latest = r3.status === 200 ? r3.json.refresh_token : r2.json.refresh_token;
  assert.equal((await tokenRequest(REALM, { grant_type: "refresh_token", refresh_token: latest, client_id: "web", client_secret: web.secret })).status, 400);
  const intro = await (await fetch(`${KC}/realms/${REALM}/protocol/openid-connect/token/introspect`, { method: "POST",
    body: new URLSearchParams({ token: s.tokens.access_token, client_id: "web", client_secret: web.secret }) })).json();
  assert.equal(intro.active, false);
});

test("K10 freshness: max_age forces re-authentication and a new auth_time; prompt=login too; acr and amr recorded", async () => {
  await createUser(REALM, "u-fresh", PW);
  const first = await fullLogin("u-fresh", PW);
  const id1 = await verifyJwt(first.tokens.id_token, { realm: REALM, audience: "web", nonce: first.req.nonce });
  await new Promise((r) => setTimeout(r, 1500));
  // Same browser session, max_age=0: the login form is shown again.
  const req = authRequest(REALM, "web", { max_age: "0" });
  await first.page.goto(req.url);
  assert.ok(await first.page.locator("#password").count(), "re-authentication required");
  await first.page.fill("#password", PW);
  await first.page.click("#kc-login");
  const cb = await waitCallback(req.state);
  const t = await exchange(REALM, web, cb.searchParams.get("code")!, req.verifier);
  const id2 = await verifyJwt(t.json.id_token, { realm: REALM, audience: "web", nonce: req.nonce });
  assert.ok(id2.auth_time > id1.auth_time, "auth_time moved forward");
  // Without max_age the SSO session is reused silently and auth_time stays.
  const req3 = authRequest(REALM, "web");
  await first.page.goto(req3.url);
  const cb3 = await waitCallback(req3.state);
  const id3 = await verifyJwt((await exchange(REALM, web, cb3.searchParams.get("code")!, req3.verifier)).json.id_token, { realm: REALM, audience: "web", nonce: req3.nonce });
  assert.equal(id3.auth_time, id2.auth_time);
  console.log(`acr: first=${id1.acr} reauth=${id2.acr} sso=${id3.acr}; amr: ${JSON.stringify(id2.amr)}`);
  await first.ctx.close();
});

// --- federation with a local test identity provider (K7a, K8) -----------------------------------------------------
const IDP = `idp-${run}`;
async function setupIdp() {
  if ((await admin(`/${IDP}`)).status === 200) return;
  await createRealm(IDP, { passwordPolicy: "length(15)" });
  const broker = await createClient(IDP, "spike-broker", { redirectUris: [`${KC}/realms/${REALM}/broker/local-idp/endpoint`] });
  // Browser uses localhost:8180; Keycloak calls its own token endpoint inside the container (localhost:8080). The token
  // issuer follows the host of the authorization request (localhost:8180); a wrong expected issuer was refused (observed).
  const inner = `http://localhost:8080/realms/${IDP}/protocol/openid-connect`;
  await adminJson(`/${REALM}/identity-provider/instances`, { method: "POST", body: JSON.stringify({
    alias: "local-idp", providerId: "oidc", enabled: true, trustEmail: false, storeToken: false,
    config: { authorizationUrl: `${KC}/realms/${IDP}/protocol/openid-connect/auth`, tokenUrl: `${inner}/token`, jwksUrl: `${inner}/certs`,
      issuer: `${KC}/realms/${IDP}`, useJwksUrl: "true", validateSignature: "true", clientId: "spike-broker",
      clientSecret: broker.secret, clientAuthMethod: "client_secret_post", pkceEnabled: "true", pkceMethod: "S256",
      defaultScope: "openid email profile", syncMode: "IMPORT" } }) });
}
async function viaIdp(page: import("playwright-core").Page, idpUser: string, state: string) {
  await page.click("#social-local-idp");
  await page.fill("#username", idpUser);
  await page.fill("#password", PW);
  await page.click("#kc-login");
  for (let i = 0; i < 3; i++) { // first broker login may ask to review the profile
    if (await waitCallback(state, 2500).then(() => true, () => false)) return "callback";
    if (await page.locator("#otp").count()) return "otp";
    if (await page.locator("#linkAccount, #updateProfile, button[name=submitAction][value=linkAccount]").count()) return "link-confirm";
    const submit = page.locator("#kc-update-profile-form button[type=submit], #kc-update-profile-form input[type=submit]");
    if (await submit.count()) await submit.first().click();
  }
  return `other: ${(await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 200)}`;
}

test("K7a federation with a local OIDC identity provider (PKCE, signed tokens): account keyed by issuer + subject, not by e-mail", async () => {
  await setupIdp();
  const idpUid = await createUser(IDP, "fed-user", PW);
  const ctx = await browser.newContext({ locale: "en-US" });
  try {
    const { page } = await newPage(ctx);
    const req = authRequest(REALM, "web");
    await page.goto(req.url);
    assert.equal(await viaIdp(page, "fed-user", req.state), "callback");
    const local = (await adminJson<any[]>(`/${REALM}/users?email=fed-user@example.test`))[0];
    const links = await adminJson<any[]>(`/${REALM}/users/${local.id}/federated-identity`);
    assert.deepEqual(links.map((l) => [l.identityProvider, l.userId]), [["local-idp", idpUid]], "link = provider + subject");
  } finally { await ctx.close(); }
});

test("K8 secure linking: an IdP account with the e-mail of an existing local account is not merged automatically", async () => {
  await setupIdp();
  const localId = await createUser(REALM, "dup-local", PW, { email: "dup@example.test" });
  await createUser(IDP, "dup-remote", PW, { email: "dup@example.test" });
  const ctx = await browser.newContext({ locale: "en-US" });
  try {
    const { page } = await newPage(ctx);
    const req = authRequest(REALM, "web");
    await page.goto(req.url);
    const r = await viaIdp(page, "dup-remote", req.state);
    console.log(`existing e-mail via IdP -> ${r.slice(0, 120)}`);
    assert.equal(r, "link-confirm", "the link must be confirmed (re-authentication), no automatic merge");
    assert.deepEqual(await adminJson<any[]>(`/${REALM}/users/${localId}/federated-identity`), [], "not linked");
  } finally { await ctx.close(); }
});

test("K7 social login is not MFA: by default an IdP login skips the local OTP (FAIL); with a post-broker OTP flow it is required", async () => {
  await setupIdp();
  const { secret } = await enrolTotp("u-fed-otp");
  const uid = (await adminJson<any[]>(`/${REALM}/users?username=u-fed-otp&exact=true`))[0].id;
  const remoteId = await createUser(IDP, "fed-otp-remote", PW, { email: "fed-otp-remote@example.test" });
  await adminJson(`/${REALM}/users/${uid}/federated-identity/local-idp`, { method: "POST", body: JSON.stringify({ identityProvider: "local-idp", userId: remoteId, userName: "fed-otp-remote" }) });
  const attempt = async () => {
    const ctx = await browser.newContext({ locale: "en-US" });
    try {
      const { page } = await newPage(ctx);
      const req = authRequest(REALM, "web");
      await page.goto(req.url);
      return await viaIdp(page, "fed-otp-remote", req.state);
    } finally { await ctx.close(); }
  };
  const byDefault = await attempt();
  console.log(`IdP login of a user with OTP, default flows: ${byDefault}`);
  assert.equal(byDefault, "callback", "recorded FAIL of the default: the IdP login skipped the local OTP");
  // Configure a post-broker-login flow with the conditional OTP form.
  await adminJson(`/${REALM}/authentication/flows`, { method: "POST", body: JSON.stringify({ alias: "spike-post-broker", providerId: "basic-flow", topLevel: true, builtIn: false }) });
  await adminJson(`/${REALM}/authentication/flows/spike-post-broker/executions/execution`, { method: "POST", body: JSON.stringify({ provider: "auth-conditional-otp-form" }) });
  const ex = (await adminJson<any[]>(`/${REALM}/authentication/flows/spike-post-broker/executions`))[0];
  await adminJson(`/${REALM}/authentication/flows/spike-post-broker/executions`, { method: "PUT", body: JSON.stringify({ ...ex, requirement: "REQUIRED" }) });
  const idp = await adminJson(`/${REALM}/identity-provider/instances/local-idp`);
  await adminJson(`/${REALM}/identity-provider/instances/local-idp`, { method: "PUT", body: JSON.stringify({ ...idp, postBrokerLoginFlowAlias: "spike-post-broker" }) });
  const configured = await attempt();
  console.log(`IdP login of a user with OTP, post-broker OTP flow: ${configured}`);
  assert.equal(configured, "otp", "OTP required after the IdP login");
  void secret;
});

// --- portability: export, import, continuity, re-enrolment (K15a–d) -----------------------------------------------
function exportRealm(): any {
  const out = `/tmp/export-${run}-${randomBytes(3).toString("hex")}.json`;
  try {
    execFileSync("docker", ["exec", "foundation-spikes-keycloak-1", "/opt/keycloak/bin/kc.sh", "export", "--realm", REALM, "--file", out, "--users", "same_file"], { stdio: "ignore", timeout: 240_000 });
    const raw = execFileSync("docker", ["exec", "foundation-spikes-keycloak-1", "cat", out], { encoding: "utf8", maxBuffer: 128 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
    try { return JSON.parse(raw); } catch { throw new Error("export is not valid JSON (content not shown)"); }
  } finally {
    execFileSync("docker", ["exec", "foundation-spikes-keycloak-1", "rm", "-f", out]); // holds hashes and seeds
  }
}

test("K15a–d export (fields per data type), delete and re-import (same instance), same subject, password/TOTP/passkey keep working, controlled re-enrolment", async () => {
  // A passkey user whose authenticator stays open for the whole test.
  const pk = await registerPasskey("u-port", true);
  const { secret } = await enrolTotp("u-port-otp");
  const reenrol = await createUser(REALM, "u-port-reenrol", PW);
  void reenrol;
  const realm = exportRealm();
  const users: any[] = realm.users;
  const byName = (n: string) => users.find((u) => u.username === n);
  const types = (u: any) => (u.credentials ?? []).map((c: any) => c.type);
  const fields: Record<string, string> = {};
  const pw = byName("u-port-otp").credentials.find((c: any) => c.type === "password");
  fields.password = `algorithm=${JSON.parse(pw.credentialData).algorithm}, hash present=${!!JSON.parse(pw.secretData).value}`;
  const otp = byName("u-port-otp").credentials.find((c: any) => c.type === "otp");
  fields.totp = `seed present=${!!JSON.parse(otp.secretData).value}, params=${Object.keys(JSON.parse(otp.credentialData)).sort().join("/")}`;
  const wa = byName("u-port").credentials.find((c: any) => c.type === "webauthn-passwordless");
  fields.passkey = `credentialData keys=${Object.keys(JSON.parse(wa.credentialData)).sort().join("/")}`;
  const rec = byName("u-rec")?.credentials?.find((c: any) => c.type === "recovery-authn-codes");
  fields.recoveryCodes = rec ? `present (credentialData keys=${Object.keys(JSON.parse(rec.credentialData)).sort().join("/")}; secret keys=${Object.keys(JSON.parse(rec.secretData)).sort().join("/")})` : "absent";
  const fed = byName("fed-user")?.federatedIdentities ?? [];
  fields.federation = fed.length ? `identityProvider+userId (${Object.keys(fed[0]).sort().join("/")})` : "not in this run";
  const pu = byName("u-port-otp");
  fields.user = `id=${!!pu.id}, email=${!!pu.email}, emailVerified=${pu.emailVerified}`;
  console.log(`K15a export fields: ${JSON.stringify(fields)}`);
  assert.ok(JSON.parse(wa.credentialData).credentialPublicKey && JSON.parse(wa.credentialData).credentialId, "passkey public key and id exported");
  assert.ok("counter" in JSON.parse(wa.credentialData), "signature counter exported");
  if (fed.length) assert.ok(fed[0].userId, "federated subject exported"); // present when the federation tests ran first

  // K15b/c: Keycloak keeps user ids unique across realms of one database, so a second realm cannot hold the same ids.
  // The move is simulated by deleting the users and importing them back from the export (same mechanism a migration to
  // another Keycloak instance would use; a separate instance was not tested).
  const NEW = REALM;
  try {
    const newWeb = web;
    for (const n of ["u-port", "u-port-otp", "u-port-reenrol"]) {
      const u = (await adminJson<any[]>(`/${REALM}/users?username=${n}&exact=true`))[0];
      assert.equal((await admin(`/${REALM}/users/${u.id}`, { method: "DELETE" })).status, 204);
    }
    const pick = ["u-port", "u-port-otp", "u-port-reenrol"].map(byName).map((u) => u.username === "u-port-reenrol"
      ? { ...u, credentials: (u.credentials ?? []).filter((c: any) => c.type === "password"), requiredActions: ["webauthn-register-passwordless"] } : u);
    const imp = await admin(`/${NEW}/partialImport`, { method: "POST", body: JSON.stringify({ ifResourceExists: "FAIL", users: pick }) });
    assert.equal(imp.status, 200, await imp.text());
    const login = async (username: string, withOtp: boolean) => {
      const ctx = await browser.newContext({ locale: "en-US" });
      const { page } = await newPage(ctx);
      const req = authRequest(NEW, "web");
      await page.goto(req.url);
      await submitLogin(page, username, PW);
      if (withOtp) { await page.waitForSelector("#otp", { timeout: 10000 }); await nextStep(); await page.fill("#otp", totp(secret)); await page.click("#kc-login"); }
      const cb = await waitCallback(req.state);
      const t = await tokenRequest(NEW, { grant_type: "authorization_code", code: cb.searchParams.get("code")!, redirect_uri: REDIRECT, client_id: "web", client_secret: newWeb.secret, code_verifier: req.verifier });
      await ctx.close();
      return JSON.parse(Buffer.from(t.json.id_token.split(".")[1], "base64url").toString());
    };
    const claims = await login("u-port-otp", true);
    assert.equal(claims.sub, byName("u-port-otp").id, "same subject after the move (continuity)");
    // Passkey: the same authenticator signs in to the new realm (RP ID unchanged).
    await pk.page.context().clearCookies();
    const req = authRequest(NEW, "web");
    await pk.page.goto(req.url);
    let cb = await waitCallback(req.state, 3000).catch(() => null);
    if (!cb && (await pk.page.locator("#authenticateWebAuthnButton").count())) { await pk.page.click("#authenticateWebAuthnButton"); cb = await waitCallback(req.state, 6000).catch(() => null); }
    console.log(`passkey after delete + import: ${cb ? "signed in" : "refused"}`);
    assert.ok(cb, "imported passkey works with the same RP ID");
    // K15d: a user whose passkey did not move signs in with the remaining method and must enrol a new passkey.
    const ctx = await browser.newContext({ locale: "en-US" });
    const { page } = await newPage(ctx);
    page.on("dialog", (d) => d.accept(`re-${randomBytes(2).toString("hex")}`));
    await virtualAuthenticator(page, true);
    const r2 = authRequest(NEW, "web");
    await page.goto(r2.url);
    await submitLogin(page, "u-port-reenrol", PW);
    await page.waitForSelector("#registerWebAuthn", { timeout: 10000 });
    assert.equal(await waitCallback(r2.state, 1500).then(() => "code", () => "none"), "none", "no access before re-enrolment");
    await page.click("#registerWebAuthn");
    assert.ok(await waitCallback(r2.state, 8000), "re-enrolled");
    await ctx.close();
  } finally {
    await pk.ctx.close();
  }
});
