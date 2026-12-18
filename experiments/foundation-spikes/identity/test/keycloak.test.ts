// Identity experiment: Keycloak (first run on 26.8.2; 26.8.3 since 17.12.2026) (container, PostgreSQL 18). Protocol: docs/research/identity-session-and-access.md §6.
// Automated through the admin REST API and the token endpoint. The password grant is used ONLY as a test harness to
// obtain tokens without a browser; it is not the production flow (RFC 9700 forbids it). Synthetic users; fresh realms per run.
// Run (keycloak container up): node --env-file=../.env --test test/keycloak.test.ts
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";

const KC = "http://127.0.0.1:8180";
const run = randomBytes(3).toString("hex");
const CUSTOMER = `customer-${run}`, STAFF = `staff-${run}`;
let adminToken = "";
const clients: Record<string, { id: string; secret: string }> = {};

async function adminFetch(path: string, init: RequestInit = {}) {
  return fetch(`${KC}/admin/realms${path}`, { ...init, headers: { authorization: `Bearer ${adminToken}`, "content-type": "application/json", ...(init.headers ?? {}) } });
}
async function form(url: string, body: Record<string, string>) {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(body) });
  return { status: r.status, json: await r.json().catch(() => ({})) as any };
}
const tokenUrl = (realm: string) => `${KC}/realms/${realm}/protocol/openid-connect/token`;
async function passwordGrant(realm: string, username: string, password: string, totp?: string) {
  const c = clients[realm];
  return form(tokenUrl(realm), { grant_type: "password", client_id: "spike-app", client_secret: c.secret, username, password, scope: "openid", ...(totp ? { totp } : {}) });
}
async function introspect(realm: string, token: string) {
  const c = clients[realm];
  return (await form(`${tokenUrl(realm)}/introspect`, { client_id: "spike-app", client_secret: c.secret, token })).json;
}
function totp(secret: string, offsetSteps = 0) {
  const counter = Math.floor(Date.now() / 1000 / 30) + offsetSteps;
  const buf = Buffer.alloc(8); buf.writeBigUInt64BE(BigInt(counter));
  const h = createHmac("sha1", Buffer.from(secret, "utf8")).update(buf).digest();
  const o = h[h.length - 1] & 0xf;
  return String(((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000)).padStart(6, "0");
}
async function createUser(realm: string, username: string, password: string, extra: object = {}) {
  const r = await adminFetch(`/${realm}/users`, { method: "POST", body: JSON.stringify({ username, email: `${username}@example.test`, firstName: "Synthetic", lastName: "User", emailVerified: true, enabled: true, ...extra }) });
  assert.equal(r.status, 201, await r.text());
  const id = r.headers.get("location")!.split("/").pop()!;
  const pw = await adminFetch(`/${realm}/users/${id}/reset-password`, { method: "PUT", body: JSON.stringify({ type: "password", value: password, temporary: false }) });
  return { id, pwStatus: pw.status, pwBody: pw.status === 204 ? "" : await pw.text() };
}

before(async () => {
  const pw = process.env.KEYCLOAK_ADMIN_PASSWORD!;
  const t = await form(`${KC}/realms/master/protocol/openid-connect/token`, { grant_type: "password", client_id: "admin-cli", username: "spike-admin", password: pw });
  assert.equal(t.status, 200, "admin login");
  adminToken = t.json.access_token;
  for (const realm of [CUSTOMER, STAFF]) {
    const r = await fetch(`${KC}/admin/realms`, { method: "POST", headers: { authorization: `Bearer ${adminToken}`, "content-type": "application/json" },
      body: JSON.stringify({ realm, enabled: true, bruteForceProtected: true,
        passwordPolicy: "length(15) and maxLength(64) and notUsername and notEmail",
        otpPolicyType: "totp", otpPolicyDigits: 6, otpPolicyPeriod: 30, otpPolicyAlgorithm: "HmacSHA1", otpPolicyCodeReusable: false }) });
    assert.equal(r.status, 201, await r.text());
    const secret = randomBytes(24).toString("base64url");
    const c = await adminFetch(`/${realm}/clients`, { method: "POST", body: JSON.stringify({ clientId: "spike-app", enabled: true, publicClient: false, secret, directAccessGrantsEnabled: true, standardFlowEnabled: true, redirectUris: ["http://127.0.0.1/cb"] }) });
    assert.equal(c.status, 201, await c.text());
    clients[realm] = { id: c.headers.get("location")!.split("/").pop()!, secret };
    // Keycloak 26.8 accepts introspection only from a client in the token audience: add an audience mapper.
    const m = await adminFetch(`/${realm}/clients/${clients[realm].id}/protocol-mappers/models`, { method: "POST", body: JSON.stringify({
      name: "aud-spike-app", protocol: "openid-connect", protocolMapper: "oidc-audience-mapper",
      config: { "included.client.audience": "spike-app", "access.token.claim": "true", "introspection.token.claim": "true" } }) });
    assert.equal(m.status, 201, await m.text());
  }
});

test("K1 customer and staff realms are separate: a customer token is not accepted by the staff realm", async () => {
  await createUser(CUSTOMER, "cust1", "correct-horse-battery-staple-1");
  const t = await passwordGrant(CUSTOMER, "cust1", "correct-horse-battery-staple-1");
  assert.equal(t.status, 200);
  assert.equal((await introspect(CUSTOMER, t.json.access_token)).active, true);
  assert.equal((await introspect(STAFF, t.json.access_token)).active, false);
  const payload = JSON.parse(Buffer.from(t.json.access_token.split(".")[1], "base64url").toString());
  assert.match(payload.iss, new RegExp(`/realms/${CUSTOMER}$`));
});

test("K2 password policy: shorter than 15 characters and password equal to username are rejected", async () => {
  const short = await createUser(CUSTOMER, "cust2", "Short-pass-1");
  assert.equal(short.pwStatus, 400);
  assert.match(short.pwBody, /invalidPasswordMinLength/);
  const same = await createUser(CUSTOMER, "cust-same-as-password-x", "cust-same-as-password-x");
  assert.equal(same.pwStatus, 400);
  assert.match(same.pwBody, /invalidPasswordNotUsername/);
  const good = await createUser(CUSTOMER, "cust2-ok", "fifteen-chars-x"); // positive control: exactly 15 characters
  assert.equal(good.pwStatus, 204, good.pwBody);
});

test("K3/K2 TOTP: a user with a required TOTP setup gets no token; an enrolled TOTP is required and a code cannot be reused", async () => {
  const req = await createUser(CUSTOMER, "cust3", "correct-horse-battery-staple-3", { requiredActions: ["CONFIGURE_TOTP"] });
  assert.equal(req.pwStatus, 204, req.pwBody); // the password was set, so a refusal below is about the TOTP requirement
  const blocked = await passwordGrant(CUSTOMER, "cust3", "correct-horse-battery-staple-3");
  assert.notEqual(blocked.status, 200);
  assert.match(String(blocked.json.error_description), /not fully set up/i);
  assert.ok(!blocked.json.access_token);
  // Enrol a TOTP credential through the documented partial import (test harness for the browser enrolment step).
  const secret = randomBytes(20).toString("hex");
  const imp = await adminFetch(`/${CUSTOMER}/partialImport`, { method: "POST", body: JSON.stringify({ ifResourceExists: "FAIL", users: [{
    username: "cust4", enabled: true, email: "cust4@example.test", firstName: "Synthetic", lastName: "User", emailVerified: true,
    credentials: [
      { type: "password", value: "correct-horse-battery-staple-4", temporary: false },
      { type: "otp", userLabel: "spike", secretData: JSON.stringify({ value: secret }),
        credentialData: JSON.stringify({ subType: "totp", digits: 6, counter: 0, period: 30, algorithm: "HmacSHA1" }) } ] }] }) });
  assert.equal(imp.status, 200, await imp.text());
  const noOtp = await passwordGrant(CUSTOMER, "cust4", "correct-horse-battery-staple-4");
  assert.notEqual(noOtp.status, 200, "password alone must not be enough once TOTP is enrolled");
  const code = totp(secret);
  const ok = await passwordGrant(CUSTOMER, "cust4", "correct-horse-battery-staple-4", code);
  assert.equal(ok.status, 200, JSON.stringify(ok.json));
  const reused = await passwordGrant(CUSTOMER, "cust4", "correct-horse-battery-staple-4", code);
  assert.notEqual(reused.status, 200, "the same TOTP code must not be accepted twice");
  // Control: the rejection is about reuse, not a lockout: after the next 30-second step a fresh code is accepted.
  await new Promise((r) => setTimeout(r, (30 - (Math.floor(Date.now() / 1000) % 30) + 1) * 1000));
  const fresh = await passwordGrant(CUSTOMER, "cust4", "correct-horse-battery-staple-4", totp(secret));
  assert.equal(fresh.status, 200, JSON.stringify(fresh.json));
});

test("K11 session revocation: after the admin logs the user out, the access token is inactive and refresh fails", async () => {
  const { id } = await createUser(CUSTOMER, "cust5", "correct-horse-battery-staple-5");
  const t = await passwordGrant(CUSTOMER, "cust5", "correct-horse-battery-staple-5");
  assert.equal((await introspect(CUSTOMER, t.json.access_token)).active, true);
  const out = await adminFetch(`/${CUSTOMER}/users/${id}/logout`, { method: "POST" });
  assert.equal(out.status, 204);
  assert.equal((await introspect(CUSTOMER, t.json.access_token)).active, false, "introspection must see the revocation at once");
  const r = await form(tokenUrl(CUSTOMER), { grant_type: "refresh_token", client_id: "spike-app", client_secret: clients[CUSTOMER].secret, refresh_token: t.json.refresh_token });
  assert.equal(r.status, 400);
  // Note: the JWT signature of the old access token stays valid until it expires; only introspection (or a session check
  // in our service) sees the revocation. Recorded as the integrated-system requirement for K11.
});

test("K11 disabling a user stops new tokens at once", async () => {
  const { id, pwStatus, pwBody } = await createUser(CUSTOMER, "cust6", "correct-horse-battery-staple-6");
  assert.equal(pwStatus, 204, pwBody);
  assert.equal((await passwordGrant(CUSTOMER, "cust6", "correct-horse-battery-staple-6")).status, 200, "positive control before disabling");
  const r = await adminFetch(`/${CUSTOMER}/users/${id}`, { method: "PUT", body: JSON.stringify({ enabled: false }) });
  assert.equal(r.status, 204);
  assert.notEqual((await passwordGrant(CUSTOMER, "cust6", "correct-horse-battery-staple-6")).status, 200);
});

test("K15a export: a realm export contains password hashes with their algorithm and TOTP credentials (values not printed)", () => {
  const out = `/tmp/export-${run}.json`;
  let raw: string;
  try {
    execFileSync("docker", ["exec", "foundation-spikes-keycloak-1", "/opt/keycloak/bin/kc.sh", "export", "--realm", CUSTOMER, "--file", out, "--users", "same_file"], { stdio: "ignore", timeout: 180_000 });
    raw = execFileSync("docker", ["exec", "foundation-spikes-keycloak-1", "cat", out], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
  } finally {
    execFileSync("docker", ["exec", "foundation-spikes-keycloak-1", "rm", "-f", out]); // the export holds hashes and TOTP secrets
  }
  let realm: any;
  try { realm = JSON.parse(raw); } catch { throw new Error("export is not valid JSON (content not shown)"); }
  const user = realm.users.find((u: any) => u.username === "cust4");
  const pw = user.credentials.find((c: any) => c.type === "password");
  const otp = user.credentials.find((c: any) => c.type === "otp");
  const pwData = JSON.parse(pw.credentialData);
  assert.equal(pwData.algorithm, "argon2");
  assert.ok(JSON.parse(pw.secretData).value, "hash present");
  assert.ok(JSON.parse(otp.secretData).value, "TOTP secret present (export is sensitive)");
  console.log(`K15a password hash algorithm in export: ${pwData.algorithm}`);
});

test("K17 resources: container memory use is recorded (no threshold)", () => {
  const s = execFileSync("docker", ["stats", "--no-stream", "--format", "{{.MemUsage}}", "foundation-spikes-keycloak-1"], { encoding: "utf8" }).trim();
  console.log(`K17 keycloak memory: ${s}`);
  assert.ok(s.length > 0);
});
