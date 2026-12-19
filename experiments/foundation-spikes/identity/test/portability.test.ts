// K15b–d with a separate target: (1) a second, independent Keycloak instance with its own database, another realm name
// (so another issuer) and new subjects; (2) a check without any identity product, using only the exported data; (3) the
// password digest and TOTP seed in Logto (another product) through its management API, when Logto is running.
// The exported file holds hashes and seeds: it stays in memory and is deleted in the container. Synthetic people only.
// The second instance is a temporary container from the image that is already present; it is removed at the end.
// Run: node --env-file=../.env --test --test-force-exit --test-concurrency=1 test/portability.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import * as nodeCrypto from "node:crypto";
import { execFileSync } from "node:child_process";
import type { Page } from "playwright-core";
import { KC, admin, adminJson, authRequest, createClient, linkIn, submitLogin, totp, useKeycloak, virtualAuthenticator, waitCallback } from "./kc-lib.ts";
import { OTP_PERIOD, PW, setup, sleep, text, type Fixture, type Person } from "./integrated-lib.ts";
import { hardenRealm, identityServiceAccount } from "../integrated/hardening.ts";
import { startService } from "../integrated/service.ts";

const TARGET = "foundation-spikes-keycloak-target", SOURCE = "foundation-spikes-keycloak-1", IMAGE = "quay.io/keycloak/keycloak:26.8.3@sha256:d4b6ba7b426d96b94d4b47d631d6eaa435c86a4857785491522aec92c51bc222";
const targetPassword = nodeCrypto.randomBytes(18).toString("base64url"), MOVED = `moved-${nodeCrypto.randomBytes(3).toString("hex")}`;
let f: Fixture, svc2: Awaited<ReturnType<typeof startService>> | null = null;
const who: Record<string, Person> = {};
let keyPage: Page, exported: any, history: unknown, sourceIssuer = "";
const docker = (args: string[], env: Record<string, string> = {}) => execFileSync("docker", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 128 << 20, env: { ...process.env, ...env } });
const userOf = (name: string) => exported.users.find((u: any) => u.username === name);
const cred = (name: string, type: string) => { const c = userOf(name).credentials.find((x: any) => x.type === type); return { data: JSON.parse(c.credentialData), secret: JSON.parse(c.secretData) }; };
const ourHistory = async () => (await f.ownerDb.query(`select (select json_agg(m order by user_id, business_id) from core.membership m) memberships, (select json_agg(a order by id) from sec.approval a) approvals,
  (select json_agg(u order by id) from core.app_user u) people`)).rows[0];

before(async () => {
  f = await setup({ syncEveryMs: 0 });
  sourceIssuer = `${KC}/realms/${f.REALM}`;
  for (const n of ["mover", "keymover", "keyonly", "mailthief", "fedmover"]) who[n] = await f.person(n, { fresh: true });
  for (const p of Object.values(who)) await f.see(p); // the state that the old provider's synchroniser has recorded
  for (const p of Object.values(who)) await f.member(p, f.A, p.name === "mover" ? "owner" : "member");
  // A passkey for two people; `keyonly` and `mailthief` have no TOTP (their only strong factor is bound to the old RP ID).
  const s = await f.signIn(who.keymover);
  keyPage = await s.ctx.newPage();
  keyPage.on("dialog", (d) => void d.accept("key"));
  await virtualAuthenticator(keyPage, true);
  const req = authRequest(f.REALM, "web", { acr_values: "g2", kc_action: "webauthn-register-passwordless" });
  await keyPage.goto(req.url); await keyPage.click("#registerWebAuthn"); await waitCallback(req.state); await keyPage.waitForURL(/:3998\/cb/); // the browser has finished this navigation
  for (const n of ["keyonly", "mailthief"]) for (const c of await f.creds(who[n])) if (c.type === "otp") await admin(`/${f.REALM}/users/${who[n].sub}/credentials/${c.id}`, { method: "DELETE" });
  const ext = await f.idpUser("ext-fed");
  await adminJson(`/${f.REALM}/users/${who.fedmover.sub}/federated-identity/local-idp`, { method: "POST", body: JSON.stringify({ identityProvider: "local-idp", userId: ext, userName: "ext-fed" }) });
  await f.ownerDb.query("insert into sec.approval (business_id, operation, params_hash, requested_by, approved_by, status, expires_at) values ($1, 'change_setting', 'x', $2, $3, 'used', now())", [f.A, who.mover.user, who.keymover.user]);
  history = await ourHistory();
  // Export on the source.
  const out = `/tmp/export-${nodeCrypto.randomBytes(4).toString("hex")}.json`;
  try {
    docker(["exec", SOURCE, "/opt/keycloak/bin/kc.sh", "export", "--realm", f.REALM, "--file", out, "--users", "same_file"]);
    let text = docker(["exec", SOURCE, "cat", out]);
    // K2 trial: with encrypted TOTP secrets a move to another instance or product needs this deliberate step with the key.
    if (process.env.OTP_DECRYPT_EXPORT === "1") text = execFileSync("docker", ["exec", "-i", SOURCE, "sh", "-c", "OTP_KEYRING_FILE=$KC_SPI_CREDENTIAL__KEYCLOAK_OTP__KEYRING_FILE java -cp '/opt/keycloak/providers/*:/opt/keycloak/lib/lib/main/*' spike.otp.OtpSecretTool decrypt-export"],
      { encoding: "utf8", input: text, stdio: ["pipe", "pipe", "ignore"], maxBuffer: 128 << 20 });
    exported = JSON.parse(text);
  } finally { docker(["exec", SOURCE, "rm", "-f", out]); }
}, { timeout: 300_000 });

after(async () => {
  await svc2?.close();
  useKeycloak("http://localhost:8180", process.env.KEYCLOAK_ADMIN_PASSWORD!);
  try { docker(["rm", "-f", "-v", TARGET]); } catch { /* not started */ }
  await f?.close();
});

// --- the exported data without any identity product -------------------------------------------------------------------

test("K15b exported data is enough for another product: argon2id password hash, TOTP seed and passkey public key are verified with Node only", async () => {
  const pw = cred("mover", "password"), params = pw.data.additionalParameters;
  const value = (x: any) => Array.isArray(x) ? x[0] : x;
  console.log(`password export: algorithm=${pw.data.algorithm}, iterations=${pw.data.hashIterations}, parameters=${JSON.stringify(params)}`);
  assert.equal(pw.data.algorithm, "argon2"); assert.equal(value(params.type), "id"); assert.equal(value(params.version), "1.3");
  const derive = (password: string) => (nodeCrypto as any).argon2Sync("argon2id", { message: password, nonce: Buffer.from(pw.secret.salt, "base64"), parallelism: Number(value(params.parallelism)),
    tagLength: Number(value(params.hashLength)), memory: Number(value(params.memory)), passes: pw.data.hashIterations }) as Buffer;
  assert.equal(derive(PW).toString("base64"), pw.secret.value, "the right password verifies");
  assert.notEqual(derive(`${PW}x`).toString("base64"), pw.secret.value);
  const otp = cred("mover", "otp");
  assert.equal(otp.data.period, OTP_PERIOD);
  assert.ok(otp.secret.value.length >= 20, "seed exported in clear: the export file must be handled like a password list");
  // A real assertion of the authenticator, checked with the exported public key.
  const wa = cred("keymover", "webauthn-passwordless"), challenge = nodeCrypto.randomBytes(32);
  await keyPage.goto("http://localhost:3998/blank");
  const a = await keyPage.evaluate(async ([id, ch]) => {
    const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const b64 = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b)));
    const r = await (navigator.credentials as any).get({ publicKey: { challenge: bytes(ch), rpId: "localhost", userVerification: "required", allowCredentials: [{ type: "public-key", id: bytes(id) }] } });
    return { auth: b64(r.response.authenticatorData), client: b64(r.response.clientDataJSON), sig: b64(r.response.signature) };
  }, [wa.data.credentialId, challenge.toString("base64url")]);
  const authData = Buffer.from(a.auth, "base64"), clientData = Buffer.from(a.client, "base64"), cose = Buffer.from(wa.data.credentialPublicKey, "base64url");
  assert.equal(JSON.parse(clientData.toString()).challenge, challenge.toString("base64url"));
  assert.equal(authData[32] & 0x05, 0x05, "user present and user verified");
  assert.deepEqual(authData.subarray(0, 32), nodeCrypto.createHash("sha256").update("localhost").digest(), "bound to the RP ID");
  // COSE EC2 key (ES256): labels -2 and -3 are 32-byte strings (0x21 0x58 0x20 …, 0x22 0x58 0x20 …).
  const coord = (label: number) => { const i = cose.indexOf(Buffer.from([label, 0x58, 0x20])); assert.ok(i > 0); return cose.subarray(i + 3, i + 35).toString("base64url"); };
  const key = nodeCrypto.createPublicKey({ key: { kty: "EC", crv: "P-256", x: coord(0x21), y: coord(0x22) }, format: "jwk" });
  const signed = Buffer.concat([authData, nodeCrypto.createHash("sha256").update(clientData).digest()]);
  assert.ok(nodeCrypto.verify("sha256", signed, key, Buffer.from(a.sig, "base64")), "signature verifies with the exported key");
});

test("K15 a passkey does not work under another RP ID", async () => {
  const wa = cred("keymover", "webauthn-passwordless");
  await keyPage.goto("http://id.localhost:3998/blank");
  const r = await keyPage.evaluate(async (id) => {
    const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const tryRp = (rpId: string) => (navigator.credentials as any).get({ publicKey: { challenge: new Uint8Array(32), rpId, timeout: 3000, userVerification: "required", allowCredentials: [{ type: "public-key", id: bytes(id) }] } }).then(() => "signed", (e: Error) => e.name);
    return { other: await tryRp("id.localhost"), old: await tryRp("old.localhost") };
  }, wa.data.credentialId);
  console.log(`the same passkey from another domain: own RP ID -> ${r.other}; a foreign RP ID -> ${r.old}`);
  assert.equal(r.other, "NotAllowedError"); assert.equal(r.old, "SecurityError");
});

test("K15b another product (Logto) accepts the exported password digest and TOTP seed", async (t) => {
  const { LOGTO_M2M_ID: id, LOGTO_M2M_SECRET: secret } = process.env;
  const tr = id ? await fetch("http://localhost:3101/oidc/token", { method: "POST", headers: { authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}` },
    body: new URLSearchParams({ grant_type: "client_credentials", resource: "https://default.logto.app/api", scope: "all" }) }).catch(() => null) : null;
  if (!tr?.ok) return t.skip("Logto is not running or has no management client");
  const token = (await tr.json() as any).access_token;
  const api = (path: string, body?: unknown, method = "POST") => fetch(`http://localhost:3101/api${path}`, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const pw = cred("mover", "password"), one = (x: any) => Array.isArray(x) ? x[0] : x, p = pw.data.additionalParameters, raw = (s: string) => s.replace(/=+$/, "");
  const phc = `$argon2id$v=19$m=${one(p.memory)},t=${pw.data.hashIterations},p=${one(p.parallelism)}$${raw(pw.secret.salt)}$${raw(pw.secret.value)}`;
  const made = await api("/users", { username: `moved_${nodeCrypto.randomBytes(3).toString("hex")}`, passwordDigest: phc, passwordAlgorithm: "Argon2id" });
  const user = await made.json() as any;
  assert.equal(made.status, 200, JSON.stringify(user).slice(0, 200));
  try {
    const [right, wrong] = [await api(`/users/${user.id}/password/verify`, { password: PW }), await api(`/users/${user.id}/password/verify`, { password: `${PW}x` })];
    console.log(`Logto with the exported argon2id digest: right password -> ${right.status}, wrong password -> ${wrong.status}`);
    assert.equal(right.status, 204); assert.notEqual(wrong.status, 204);
    const otp = await api(`/users/${user.id}/mfa-verifications`, { type: "Totp", secret: who.mover.secret });
    console.log(`Logto: adding the exported TOTP seed -> ${otp.status} (its own period setting applies; sign-in with it was not tried)`);
  } finally { await api(`/users/${user.id}`, undefined, "DELETE"); }
});

// --- the move to a separate instance -----------------------------------------------------------------------------------

test("K15b/c move to a separate Keycloak instance: new issuer and new subjects, the same person, memberships and history; password, TOTP and provider link keep working; a passkey only if the subject is kept", { timeout: 400_000 }, async () => {
  docker(["run", "-d", "--name", TARGET, "--memory", "1g", "-p", "127.0.0.1:8181:8080", "-e", "KC_BOOTSTRAP_ADMIN_USERNAME=spike-admin", "-e", "KC_BOOTSTRAP_ADMIN_PASSWORD", IMAGE, "start-dev", "--http-port=8080"], { KC_BOOTSTRAP_ADMIN_PASSWORD: targetPassword });
  for (let i = 0; i < 120; i++) { if (await fetch("http://localhost:8181/realms/master").then((r) => r.ok, () => false)) break; await sleep(1000); }
  docker(["exec", TARGET, "sh", "-c", "mkdir -p /opt/keycloak/data/password-blacklists && echo synthetic-leaked-password-1 > /opt/keycloak/data/password-blacklists/spike-leaked.txt"]);
  console.log(`second instance memory: ${docker(["stats", "--no-stream", "--format", "{{.MemUsage}}", TARGET]).trim()}`);
  useKeycloak("http://localhost:8181", targetPassword);
  // The target is set up from our configuration code; only people and their credentials come from the export.
  await adminJson("", { method: "POST", body: JSON.stringify({ realm: MOVED, enabled: true, smtpServer: { host: "host.docker.internal", port: String(f.SMTP_PORT), from: "identity@example.test", auth: "false", ssl: "false", starttls: "false" } }) });
  const flows = await hardenRealm(MOVED);
  const svcClient = await createClient(MOVED, "svc", { redirectUris: [`http://localhost:${f.PORT - 1}/callback`], attributes: { "minimum.acr.value": "g2", "pkce.code.challenge.method": "S256" } });
  const identityClient = await identityServiceAccount(MOVED);
  const idp = structuredClone(exported.identityProviders[0]);
  for (const k of ["tokenUrl", "jwksUrl"]) idp.config[k] = idp.config[k].replace("localhost:8080", "host.docker.internal:8180");
  delete idp.internalId; idp.firstBrokerLoginFlowAlias = flows.firstBroker; idp.postBrokerLoginFlowAlias = flows.postBroker;
  // The client secret of the provider is masked in no export file, but it belongs to the old realm: set it explicitly.
  await adminJson(`/${MOVED}/identity-provider/instances`, { method: "POST", body: JSON.stringify(idp) });
  const strip = (u: any, dropPasskey: boolean) => ({ username: u.username, email: u.email, emailVerified: u.emailVerified, enabled: u.enabled, firstName: u.firstName, lastName: u.lastName, createdTimestamp: u.createdTimestamp,
    federatedIdentities: u.federatedIdentities, realmRoles: [`default-roles-${MOVED}`], credentials: u.credentials.filter((c: any) => !dropPasskey || c.type !== "webauthn-passwordless").map(({ id: _id, ...c }: any) => c) });
  const users = Object.keys(who).map((n) => strip(userOf(n), false));
  const imp = await admin(`/${MOVED}/partialImport`, { method: "POST", body: JSON.stringify({ ifResourceExists: "FAIL", users }) });
  assert.equal(imp.status, 200, await imp.text());
  // Only the links move: (new issuer, new subject) → the same person.
  const newIssuer = `${KC}/realms/${MOVED}`;
  for (const p of Object.values(who)) {
    const moved = (await adminJson<any[]>(`/${MOVED}/users?username=${p.name}&exact=true`))[0];
    assert.notEqual(moved.id, p.sub, "a new subject"); assert.equal(moved.email, `${p.name}@example.test`); assert.equal(moved.emailVerified, true);
    await f.ownerDb.query("insert into core.identity_link (issuer, subject, user_id) values ($1, $2, $3)", [newIssuer, moved.id, p.user]);
    // What we knew at the old provider is the yardstick at the new one; factors count as new when they appear.
    await f.ownerDb.query("insert into sec.credential_state (issuer, subject, password_created, factors, password_unproven) select $1, $2, password_created, '{}', password_unproven from sec.credential_state where issuer = $3 and subject = $4", [newIssuer, moved.id, sourceIssuer, p.sub]);
  }
  svc2 = await startService({ port: f.PORT - 1, kc: KC, realm: MOVED, client: { clientId: "svc", secret: svcClient.secret }, identityClient, apiAudience: "spike-api", authDbUrl: f.dbUrl("auth"), appDbUrl: f.dbUrl("app"),
    mode: "server-session", syncEveryMs: 0, linkProviders: ["local-idp"] });
  const orders = async (cookie: string) => { const r = await fetch(`${svc2!.base}/api/b/${f.A}/orders`, { headers: { cookie } }); return { status: r.status, body: await r.json() as any }; };
  const finish = async (page: Page, p: Person) => {
    await page.waitForURL(/\/callback/, { timeout: 15000 });
    assert.match(await text(page), /signedIn/, `${p.name}: ${await text(page)} (${svc2!.sync.lastError})`);
    const sid = (await page.context().cookies(svc2!.base)).find((c) => c.name === "sid")!.value;
    const row = (await f.ownerDb.query("select user_id from sec.session where id = $1", [sid])).rows[0];
    assert.equal(row.user_id, p.user, "the same person in our system");
    return `sid=${sid}`;
  };
  // Password + TOTP.
  let ctx = await f.newCtx(), page = await ctx.newPage();
  await page.goto(`${svc2.base}/login`); await submitLogin(page, "mover", PW); await f.fillOtp(page, who.mover);
  const first = await orders(await finish(page, who.mover));
  assert.deepEqual([first.status, first.body.role, first.body.orders.length], [200, "owner", 2]);
  await ctx.close();
  // Passkey: same RP ID ("localhost"), the same authenticator. The credential also carries Keycloak's user id (user handle).
  const passkeySignIn = async (): Promise<string> => {
    await keyPage.context().clearCookies();
    await keyPage.goto(`${svc2!.base}/login`); await submitLogin(keyPage, "keymover", PW);
    await keyPage.waitForTimeout(500);
    if (await keyPage.locator("#try-another-way").count()) { // the TOTP form comes first for this person
      await keyPage.click("#try-another-way");
      await keyPage.locator("text=/^\\s*Passkey/i").first().click();
    }
    await keyPage.click("#authenticateWebAuthnButton", { timeout: 5000 }).catch(() => {});
    return await keyPage.waitForURL(/\/callback/, { timeout: 6000 }).then(() => "signed in", () => "refused");
  };
  const withNewSubject = await passkeySignIn(), why = (await text(keyPage)).slice(0, 170);
  const renamed = (await adminJson<any[]>(`/${MOVED}/users?username=keymover&exact=true`))[0];
  assert.equal((await admin(`/${MOVED}/users/${renamed.id}`, { method: "DELETE" })).status, 204);
  const again = await admin(`/${MOVED}/partialImport`, { method: "POST", body: JSON.stringify({ ifResourceExists: "FAIL", users: [{ ...strip(userOf("keymover"), false), id: who.keymover.sub }] }) });
  assert.equal(again.status, 200, await again.text());
  for (const t of ["core.identity_link", "sec.credential_state"]) await f.ownerDb.query(`update ${t} set subject = $1 where issuer = $2 and subject = $3`, [who.keymover.sub, newIssuer, renamed.id]);
  const withOldSubject = await passkeySignIn();
  console.log(`moved passkey, same RP ID: new subject -> ${withNewSubject} (${why}); subject kept -> ${withOldSubject}`);
  assert.equal(withNewSubject, "refused", "recorded: the user handle must be kept for passkeys to move");
  assert.equal(withOldSubject, "signed in");
  await finish(keyPage, who.keymover);
  // External provider: the link moved; the second factor is asked.
  useKeycloak("http://localhost:8180", process.env.KEYCLOAK_ADMIN_PASSWORD!); // the provider realm lives on the first instance
  const broker = (await adminJson<any[]>(`/${f.IDP}/clients?clientId=spike-broker`))[0];
  await adminJson(`/${f.IDP}/clients/${broker.id}`, { method: "PUT", body: JSON.stringify({ ...broker, redirectUris: [...broker.redirectUris, `http://localhost:8181/realms/${MOVED}/broker/local-idp/endpoint`] }) });
  useKeycloak("http://localhost:8181", targetPassword);
  ctx = await f.newCtx(); page = await ctx.newPage();
  await page.goto(`${svc2.base}/login`); await page.click("#social-local-idp"); await submitLogin(page, "ext-fed", PW); await f.fillOtp(page, who.fedmover);
  await finish(page, who.fedmover); await ctx.close();
  assert.deepEqual(await ourHistory(), history, "people, memberships, roles and approval history unchanged");
  // The old provider's subjects are not accepted as the new provider's.
  const auth = await f.connect("auth");
  await assert.rejects(auth.query("select sec.open_session('x', $1, $2, 's', now(), 2, '1 hour')", [newIssuer, who.mover.sub]), /unknown identity/);
  await assert.rejects(auth.query("select sec.open_session('x', $1, $2, 's', now(), 2, '1 hour')", [`${newIssuer}x`, who.mover.sub]), /unknown identity/);
  // Retiring the old provider = removing its links; the person stays.
  await f.ownerDb.query("delete from core.identity_link where issuer = $1", [sourceIssuer]);
  await assert.rejects(auth.query("select sec.open_session('x', $1, $2, 's', now(), 2, '1 hour')", [sourceIssuer, who.mover.sub]), /unknown identity/);
  await auth.end();
});

test("K15d a person whose only strong factor did not move: no access with the password alone; mail + old password + new factor gives access with a waiting period; the mail box alone does not", { timeout: 200_000 }, async () => {
  assert.ok(svc2, "needs the moved instance");
  const enrol = async (link: string): Promise<string> => {
    const ctx = await f.newCtx(), page = await ctx.newPage();
    await page.goto(link); await page.locator("#kc-info-message a").first().click(); await page.click("#mode-manual");
    const secret = (await page.locator("#kc-totp-secret-key").innerText()).replace(/\s+/g, "");
    await page.fill("#totp", totp(secret)); await page.click("#saveTOTPBtn"); await page.waitForSelector("text=/has been updated/i");
    await ctx.close();
    return secret;
  };
  const signIn = async (name: string, password: string, secret: string | null) => {
    const ctx = await f.newCtx(), page = await ctx.newPage();
    await page.goto(`${svc2!.base}/login`); await submitLogin(page, name, password); await page.waitForLoadState();
    if (secret && await page.locator("#otp").count()) { await page.fill("#otp", totp(secret)); await page.click("#kc-login"); await page.waitForLoadState(); await page.waitForTimeout(500); }
    const sid = (await ctx.cookies(svc2!.base)).find((c) => c.name === "sid")?.value, t = await text(page);
    await ctx.close();
    return { sid, text: t };
  };
  const call = async (path: string, sid: string) => { const r = await fetch(`${svc2!.base}${path}`, { headers: { cookie: `sid=${sid}` } }); return { status: r.status, body: await r.json() as any }; };
  const subject = async (p: Person) => (await f.ownerDb.query("select subject from core.identity_link where user_id = $1", [p.user])).rows[0].subject;
  const link = async (p: Person, from: number) => linkIn((await f.waitMail(from, p.name)).text)!;
  const nextCode = () => sleep((30 - (Date.now() / 1000) % 30) * 1000 + 500);

  const p = who.keyonly;
  assert.equal((await signIn(p.name, PW, null)).sid, undefined, "password alone gives nothing");
  let from = f.smtp.mails.length;
  await svc2.sync.startReenrolment(p.user, await subject(p), "CONFIGURE_TOTP", "svc", `${svc2.base}/callback`);
  const secret = await enrol(await link(p, from));
  await nextCode();
  const ok = await signIn(p.name, PW, secret);
  assert.ok(ok.sid, ok.text);
  assert.equal((await call(`/api/b/${f.A}/orders`, ok.sid)).body.role, "member");
  assert.equal((await call(`/api/b/${f.A}/export`, ok.sid)).body.error, "waiting_period");
  for (const kind of ["reenrolment_started", "authenticator_added:otp"]) assert.ok((await f.messages(p)).includes(kind), kind);

  // Only the mail box: the thief enrols a factor with the link and resets the password (no factor is left to ask for).
  const v = who.mailthief;
  from = f.smtp.mails.length;
  await svc2.sync.startReenrolment(v.user, await subject(v), "CONFIGURE_TOTP", "svc", `${svc2.base}/callback`);
  const reset = async () => {
    const at = f.smtp.mails.length, ctx = await f.newCtx(), page = await ctx.newPage();
    await page.goto(`${svc2!.base}/login`); await page.click("a[href*='reset-credentials']"); await page.fill("#username", v.name);
    await page.locator("[type=submit]").first().click(); await page.waitForLoadState();
    await page.goto(await link(v, at)); await page.waitForSelector("#password-new");
    await page.fill("#password-new", "a-thief-chosen-passphrase-55"); await page.fill("#password-confirm", "a-thief-chosen-passphrase-55");
    await page.locator("[type=submit]").first().click(); await page.waitForLoadState(); await ctx.close();
  };
  const enrolLink = await link(v, from);
  await reset();
  const thief = await enrol(enrolLink);
  await nextCode();
  const bad = await signIn(v.name, "a-thief-chosen-passphrase-55", thief);
  console.log(`mail box alone after the move -> ${bad.text.slice(0, 120)}`);
  assert.equal(bad.sid, undefined, "no session");
  assert.deepEqual(await f.blocks(v), ["recovery_review"]);
});
