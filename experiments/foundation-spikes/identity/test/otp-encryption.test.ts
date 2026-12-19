// K2 trial: TOTP secrets encrypted by a Keycloak extension, realm keys in keystore files outside the database.
// Criteria E1–E5 are fixed in keycloak-otp-encryption/README.md (written before the code); E6 is the run of the other suites.
// A separate Keycloak container with its own new database on the spike PostgreSQL; both are removed at the end. Synthetic people
// only. Keys, seeds and dumps stay in memory or in a temporary folder that is deleted; messages name people, never values.
// Build first: docker build --output keycloak-otp-encryption/dist keycloak-otp-encryption
// Run: node --env-file=../.env --test --test-force-exit --test-concurrency=1 test/otp-encryption.test.ts
import { test as nodeTest, before, after, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import pg from "pg";
import type { Browser, Page } from "playwright-core";
import { KC, admin, adminJson, authRequest, createClient, createRealm, createUser, exchange, launch, startCallbackServer, submitLogin, tokenRequest, totp, useKeycloak, useKeystore, verifyJwt, waitCallback } from "./kc-lib.ts";

const IMAGE = "quay.io/keycloak/keycloak:26.8.3@sha256:d4b6ba7b426d96b94d4b47d631d6eaa435c86a4857785491522aec92c51bc222";
const JDK = "eclipse-temurin:21-jdk@sha256:a23dfdaf46f0fed2a5332565fe504fc02cfe0149ca68f6a58722ab96020cf68d";
const run = randomBytes(3).toString("hex"), NAME = "foundation-spikes-keycloak-otp", REALM = `otp-${run}`, DB = `keycloak_otp_${run}`, PW = "correct-horse-battery-staple", PERIOD = 5;
const { SPIKE_PG_USER: U, SPIKE_PG_PASSWORD: P, SPIKE_PG_HOST: H, SPIKE_PG_PORT: PT, KEYCLOAK_DB_PASSWORD } = process.env;
const dir = mkdtempSync(join(tmpdir(), "otp-spike-")), jars = resolve(import.meta.dirname, "../keycloak-otp-encryption/dist");
const adminPassword = randomBytes(18).toString("base64url"), storePassword = randomBytes(24).toString("base64url");
const key = () => randomBytes(32).toString("base64"), k1 = key(), k2 = key(), other = key();
const env = { ...process.env, KC_DB_PASSWORD: KEYCLOAK_DB_PASSWORD!, KC_BOOTSTRAP_ADMIN_PASSWORD: adminPassword, PGPASSWORD: P! };
/** The tests are one journey: after a failure the next ones would only report its consequences. */
let failed = false;
const test = (name: string, fn: () => unknown) => nodeTest(name, async (t: TestContext) => { if (failed) return t.skip("an earlier step failed"); try { await fn(); } catch (e) { failed = true; throw e; } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const docker = (args: string[]) => execFileSync("docker", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 256 << 20, env });
const dbEnv = ["-e", `KC_DB_URL=jdbc:postgresql://spike-pg:5432/${DB}`, "-e", "KC_DB_USERNAME=keycloak", "-e", "KC_DB_PASSWORD"];
const url = (db: string) => `postgres://${encodeURIComponent(U!)}:${encodeURIComponent(P!)}@${H}:${PT}/${db}`;

const SERVER = `otp-spike-server:${run}`; // target "server" of the Dockerfile

type Person = { name: string; id: string; secret: string; last: number }; // secret: base32, as shown to the person
const people: Record<string, Person> = {};
let root: pg.Client, db: pg.Client, browser: Browser, stopCallbacks: () => Promise<void>, client: { clientId: string; secret: string }, logs = "";

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const base32 = (s: string) => [...Buffer.from(s)].map((x) => x.toString(2).padStart(8, "0")).join("").match(/.{1,5}/g)!.map((x) => B32[parseInt(x.padEnd(5, "0"), 2)]).join("");
const raw = (p: Person) => Buffer.from([...p.secret].map((c) => B32.indexOf(c).toString(2).padStart(5, "0")).join("").match(/.{8}/g)!.map((b) => parseInt(b, 2))).toString("utf8");
/** Names of the people whose seed occurs in the text in one of its usual spellings. */
const exposed = (text: string) => Object.values(people).filter((p) => [raw(p), p.secret, Buffer.from(raw(p)).toString("base64").replace(/=+$/, ""), Buffer.from(raw(p)).toString("hex")].some((v) => text.includes(v))).map((p) => p.name);
const dump = () => docker(["exec", "-e", "PGPASSWORD", "foundation-spikes-spike-pg-1", "pg_dump", "-U", U!, "-d", DB, "--data-only"]);
const keyring = (primary: string, keys: Record<string, string>) => writeFileSync(join(dir, "otp", "keyring.json"), JSON.stringify({ primary, keys }));
const stored = async (p: Person) => (await db.query("select secret_data from credential where user_id = $1 and type = 'otp'", [p.id])).rows[0].secret_data as string;

// --- Keycloak with or without the extension ---
type Mode = { extension: boolean; noGenerated?: boolean; prebuilt?: boolean };
const GENERATED = ["RSA_GENERATED", "RSA_ENC_GENERATED", "HMAC_GENERATED", "AES_GENERATED", "ECDSA_GENERATED", "ECDH_GENERATED", "EDDSA_GENERATED"];
function launchKeycloak(o: Mode): void {
  const extension = [...(o.prebuilt ? [] : ["-v", `${jars}:/opt/keycloak/providers:ro`]), "-v", `${join(dir, "otp")}:/run/otp:ro`, "-e", "KC_SPI_CREDENTIAL__KEYCLOAK_OTP__KEYRING_FILE=/run/otp/keyring.json"];
  docker(["run", "-d", "--name", NAME, "--network", "foundation-spikes_default", "--memory", "1g", "-p", "127.0.0.1:8182:8080", ...dbEnv, "-e", "KC_DB=postgres", "-e", "KC_BOOTSTRAP_ADMIN_USERNAME=spike-admin", "-e", "KC_BOOTSTRAP_ADMIN_PASSWORD",
    "-v", `${join(dir, "keystores")}:/run/keystores:ro`, "-v", `${join(dir, "vault")}:/run/vault:ro`, "-e", "KC_SPI_KEYS__JAVA_KEYSTORE__KEYSTORES_PATH=/run/keystores", "-e", "KC_VAULT=file", "-e", "KC_VAULT_DIR=/run/vault",
    ...(o.extension ? extension : []), ...(o.noGenerated ? GENERATED.flatMap((g) => ["-e", `KC_SPI_KEYS__${g}__ENABLED=false`]) : []), ...(o.prebuilt ? [SERVER, "start", "--optimized", "--http-enabled=true", "--hostname-strict=false"] : [IMAGE, "start-dev"]), "--http-port=8080"]);
}
async function start(o: Mode): Promise<void> {
  launchKeycloak(o);
  for (let i = 0; i < 180; i++) {
    if (await fetch("http://localhost:8182/robots.txt").then(() => true, () => false)) { useKeycloak("http://localhost:8182", adminPassword); return; }
    if (docker(["inspect", "-f", "{{.State.Running}}", NAME]).trim() !== "true") break;
    await sleep(1000);
  }
  throw new Error("Keycloak did not start");
}
const currentLog = () => { const r = spawnSync("docker", ["logs", NAME], { encoding: "utf8", maxBuffer: 256 << 20 }); return r.stdout + r.stderr; };
function stop(): string {
  let out = "";
  try { out = currentLog(); docker(["rm", "-f", "-v", NAME]); } catch { /* not started */ }
  logs += out;
  return out;
}
function tool(command: string, input?: string): { ok: boolean; out: string; err: string } {
  const r = spawnSync("docker", ["run", "--rm", "-i", "--network", "foundation-spikes_default", ...dbEnv, "-e", "OTP_KEYRING_FILE=/run/otp/keyring.json", "-v", `${join(dir, "otp")}:/run/otp:ro`, "-v", `${jars}:/ext:ro`,
    "--entrypoint", "java", IMAGE, "-cp", "/ext/*:/opt/keycloak/lib/lib/main/*", "spike.otp.OtpSecretTool", command], { encoding: "utf8", input: input ?? "", maxBuffer: 256 << 20, env });
  logs += r.stderr + (command === "decrypt-export" ? "" : r.stdout);
  return { ok: r.status === 0, out: r.stdout, err: r.stderr };
}
function exportRealm(): string {
  try {
    docker(["exec", NAME, "/opt/keycloak/bin/kc.sh", "export", "--realm", REALM, "--file", "/tmp/export.json", "--users", "same_file"]);
    return docker(["exec", NAME, "cat", "/tmp/export.json"]);
  } finally { docker(["exec", NAME, "rm", "-f", "/tmp/export.json"]); }
}

// --- people ---
async function enrol(name: string): Promise<void> {
  const id = await createUser(REALM, name, PW, { requiredActions: ["CONFIGURE_TOTP"] });
  const ctx = await browser.newContext({ locale: "en-US" }), page = await ctx.newPage(), req = authRequest(REALM, "web");
  try {
    await page.goto(req.url); await submitLogin(page, name, PW);
    await page.click("#mode-manual");
    const secret = (await page.locator("#kc-totp-secret-key").innerText()).replace(/\s+/g, "");
    people[name] = { name, id, secret, last: 0 };
    await page.fill("#totp", await code(people[name])); await page.click("#saveTOTPBtn");
    await waitCallback(req.state).catch(async () => { throw new Error(`enrolment of ${name} did not finish: ${new URL(page.url()).pathname} ${(await page.locator("body").innerText()).replaceAll(people[name].secret, "***").slice(0, 400)}`); });
  } finally { await ctx.close(); }
}
const otpCredential = (value: string, subType = "totp", secretEncoding?: string) => ({ type: "otp", createdDate: Date.now(), secretData: JSON.stringify({ value }), credentialData: JSON.stringify({ subType, digits: 6, counter: 0, period: PERIOD, algorithm: "HmacSHA1", secretEncoding }) });
const importUser = (name: string, credential: object) => admin(`/${REALM}/partialImport`, { method: "POST", body: JSON.stringify({ ifResourceExists: "FAIL", users: [{ username: name, email: `${name}@example.test`, firstName: "Synthetic", lastName: "User", emailVerified: true, enabled: true, credentials: [credential] }] }) });
const find = async (name: string) => (await adminJson<any[]>(`/${REALM}/users?username=${name}&exact=true`))[0];
async function imported(name: string): Promise<void> {
  const seed = base32(randomBytes(15).toString("base64url")), r = await importUser(name, otpCredential(seed, "totp", "BASE32")); // the other spelling Keycloak knows; enrolment uses plain characters
  assert.equal(r.status, 200, `import of ${name}`);
  people[name] = { name, id: (await find(name)).id, secret: seed, last: 0 };
  await adminJson(`/${REALM}/users/${people[name].id}/reset-password`, { method: "PUT", body: JSON.stringify({ type: "password", value: PW, temporary: false }) });
}
/** A code that this person has not used yet. */
async function code(p: Person): Promise<string> {
  const step = () => Math.floor(Date.now() / 1000 / PERIOD);
  while (step() <= p.last || Date.now() / 1000 % PERIOD > PERIOD - 2) await sleep(200);
  p.last = step();
  return totp(p.secret, 0, PERIOD);
}
/** Password and code in a fresh browser: "ok" with a verified ID token, "rejected" for a wrong code, otherwise "error <status>". */
async function signIn(p: Person, otp?: string): Promise<string> {
  const ctx = await browser.newContext({ locale: "en-US" }), page: Page = await ctx.newPage(), req = authRequest(REALM, "web");
  try {
    await page.goto(req.url); await submitLogin(page, p.name, PW);
    await page.waitForSelector("#otp", { timeout: 10000 });
    await page.fill("#otp", otp ?? await code(p));
    const [response] = await Promise.all([page.waitForNavigation(), page.click("#kc-login")]);
    if (page.url().includes(":3998/cb")) {
      const cb = await waitCallback(req.state), t = await exchange(REALM, client, cb.searchParams.get("code")!, req.verifier);
      assert.equal(t.status, 200, "token request");
      await verifyJwt(t.json.id_token, { realm: REALM, audience: "web", nonce: req.nonce });
      return "ok";
    }
    const text = await page.locator("body").innerText();
    assert.deepEqual(exposed(text + page.url()), [], "no seed on the page");
    return /invalid authenticator code/i.test(text) ? "rejected" : `error ${response?.status()}`;
  } finally { await ctx.close(); }
}
/** A refusal because the stored secret is unusable: an error page (not "wrong code"), nothing counted, and the expected reason in the log. */
async function refused(p: Person, reason: RegExp, otp?: string): Promise<void> {
  const seen = currentLog().length, before = await failures(p), result = await signIn(p, otp);
  assert.match(result, /^error/, p.name); assert.equal(await failures(p), before, `${p.name}: not counted as a wrong code`);
  assert.match(currentLog().slice(seen), reason, p.name);
}
const failures = async (p: Person) => (await adminJson(`/${REALM}/attack-detection/brute-force/users/${p.id}`)).numFailures as number;

// --- realm keys ---
const keyRows = async () => (await db.query(`select r.name realm, c.name component, x.name field from component c join realm r on r.id = c.realm_id join component_config x on x.component_id = c.id
  where c.provider_type = 'org.keycloak.keys.KeyProvider' and x.name in ('privateKey', 'secret', 'ecdsaPrivateKey', 'ecdhPrivateKey', 'eddsaPrivateKey') order by 1, 2`)).rows.map((r) => `${r.realm}/${r.component}/${r.field}`);
function createKeystore(realm: string): void {
  mkdirSync(join(dir, "keystores", realm), { recursive: true });
  writeFileSync(join(dir, "vault", `${realm}_keystore`), storePassword);
  const base = `-keystore /keystores/${realm}/keys.p12 -storetype PKCS12 -storepass:file /vault/${realm}_keystore`;
  docker(["run", "--rm", "-v", `${join(dir, "keystores")}:/keystores`, "-v", `${join(dir, "vault")}:/vault:ro`, JDK, "sh", "-ec", [
    ...["sig", "enc"].map((a) => `keytool -genkeypair -alias ${a} -keyalg RSA -keysize 2048 -validity 3650 -dname CN=${realm} ${base}`),
    `keytool -genseckey -alias hmac -keyalg HmacSHA512 -keysize 512 ${base}`, `keytool -genseckey -alias aes -keyalg AES -keysize 256 ${base}`].join(" && ")]);
}
before(async () => {
  stop();
  for (const d of ["otp", "keystores", "vault"]) mkdirSync(join(dir, d));
  root = new pg.Client({ connectionString: url("spike_admin") }); await root.connect();
  await root.query(`create database ${DB} owner keycloak`);
  db = new pg.Client({ connectionString: url(DB) }); await db.connect();
  browser = await launch(); stopCallbacks = await startCallbackServer();
});
after(async () => {
  stop();
  await browser?.close(); await stopCallbacks?.(); await db?.end();
  await root.query(`drop database if exists ${DB} with (force)`); await root.end();
  rmSync(dir, { recursive: true, force: true }); spawnSync("docker", ["rmi", "-f", SERVER]);
});

test("baseline without the extension: seeds are readable in the database (positive control of the search)", async () => {
  await start({ extension: false });
  await createRealm(REALM, { otpPolicyType: "totp", otpPolicyAlgorithm: "HmacSHA1", otpPolicyDigits: 6, otpPolicyInitialCounter: 0, otpPolicyLookAheadWindow: 1, otpPolicyPeriod: PERIOD, /* Keycloak applies the policy only as a whole */ bruteForceProtected: true, failureFactor: 5 });
  client = { clientId: "web", ...await createClient(REALM, "web") };
  await enrol("old"); await imported("moved");
  assert.equal(await signIn(people.old), "ok"); assert.equal(await signIn(people.moved), "ok");
  assert.deepEqual(exposed(dump()).sort(), ["moved", "old"]);
  assert.deepEqual(exposed(exportRealm()).sort(), ["moved", "old"]);
  stop();
});

test("E1+E2 enrolment, sign-in and single use work; a new seed is nowhere readable; old plain records are refused", async () => {
  keyring("k1", { k1 });
  await start({ extension: true });
  await refused(people.old, /OTP secret/); // a plain record is not accepted before the migration
  await enrol("neo"); await imported("import");
  const neo = people.neo, otp = await code(neo);
  assert.equal(await signIn(neo, otp), "ok");
  assert.equal(await signIn(neo, otp), "rejected", "the same code a second time");
  assert.equal(await signIn(neo, String((Number(await code(neo)) + 1) % 1_000_000).padStart(6, "0")), "rejected", "a wrong code");
  assert.equal(await signIn(neo), "ok"); assert.equal(await signIn(people.import), "ok");
  // The same provider serves the direct grant; renaming a credential keeps the envelope.
  const direct = { clientId: "direct", ...await createClient(REALM, "direct", { directAccessGrantsEnabled: true }) };
  const grant = async (totpCode: string) => (await tokenRequest(REALM, { grant_type: "password", client_id: "direct", client_secret: direct.secret, username: "neo", password: PW, totp: totpCode })).status;
  const once = await code(neo); assert.deepEqual([await grant(once), await grant(once)], [200, 400]); // 400 invalid_grant: the normal answer to a wrong code
  const { id: credentialId } = (await adminJson<any[]>(`/${REALM}/users/${neo.id}/credentials`)).find((c) => c.type === "otp");
  await adminJson(`/${REALM}/users/${neo.id}/credentials/${credentialId}/userLabel`, { method: "PUT", body: "renamed", headers: { "content-type": "text/plain" } });
  assert.equal(await signIn(neo), "ok");
  for (const p of [neo, people.import]) assert.match(await stored(p), /^\{"value":"otpenc\.v1\.k1\./);
  assert.deepEqual(exposed(dump()).sort(), ["moved", "old"], "only the records from before the extension");
  assert.deepEqual(exposed(exportRealm()).sort(), ["moved", "old"]);
  assert.deepEqual(exposed(JSON.stringify(await adminJson(`/${REALM}/users/${neo.id}/credentials`))), []);
});

test("E1 an envelope of another person and a counter-based credential cannot be imported", async () => {
  const value = JSON.parse(await stored(people.neo)).value;
  const r1 = await importUser("thief", otpCredential(value)), r2 = await importUser("counter", otpCredential("synthetic-counter-seed", "hotp"));
  console.log(`import of a foreign envelope: ${r1.status}; of a counter-based credential: ${r2.status}`);
  assert.notEqual(r1.status, 200); assert.notEqual(r2.status, 200);
  assert.equal(await find("thief"), undefined); assert.equal(await find("counter"), undefined);
  stop();
});

test("E4 old records are migrated once, completely and repeatably; old people sign in with the same authenticator", async () => {
  const check = tool("verify");
  assert.equal(check.ok, false); assert.match(check.out, /total=4 plain=2 older-key=0 unreadable=0/);
  const first = tool("migrate"), second = tool("migrate"), verify = tool("verify");
  assert.match(first.out, /total=4 plain=2 /, first.err); assert.match(second.out, /total=4 plain=0 older-key=0 unreadable=0/); assert.equal(verify.ok, true);
  assert.deepEqual(exposed(dump() + first.out + first.err + check.out + check.err), []);
  // What a copy of the disk still shows: old row versions and the write-ahead log.
  const onDisk = (path: string) => {
    const r = spawnSync("docker", ["exec", "foundation-spikes-spike-pg-1", "grep", "-rlaF", raw(people.old), path], { encoding: "utf8" });
    assert.ok(r.status === 0 || (r.status === 1 && !r.stderr), "grep ran"); return r.stdout.split("\n").filter(Boolean).length;
  };
  const data = (await db.query("select current_setting('data_directory') d, (select oid from pg_database where datname = current_database()) o")).rows[0];
  const files = `${data.d}/base/${data.o}`;
  await db.query("checkpoint"); const left = onDisk(files);
  assert.ok(left > 0, "positive control: the migration alone leaves the old row version in the table file");
  await db.query("vacuum full credential"); await db.query("checkpoint");
  console.log(`files that still hold the old plain seed: table files ${left}, after VACUUM FULL ${onDisk(files)}, write-ahead log ${onDisk(`${data.d}/pg_wal`)}`);
  assert.equal(onDisk(files), 0, "table files after VACUUM FULL");
});

test("E3 without the extension file: encrypted records are useless to the built-in provider, also as a seed; new plain records are detected", async () => {
  await start({ extension: false });
  const neo = people.neo, envelope = JSON.parse(await stored(neo)).value as string;
  await refused(neo, /Failed to decode otp secret using encoding \[otpenc:/);
  await refused(neo, /Failed to decode otp secret using encoding \[otpenc:/, totp(base32(envelope), 0, PERIOD)); // the code that the text of the envelope would give as a seed
  // What this cannot prevent: Keycloak itself starts and enrols new people in plain form. `verify` finds it.
  await enrol("unprotected"); assert.deepEqual(exposed(dump()), ["unprotected"]);
  stop();
  const check = tool("verify"); assert.equal(check.ok, false); assert.match(check.out, /plain=1/);
  await db.query("delete from credential where user_id = $1", [people.unprotected.id]); await db.query("vacuum full credential"); delete people.unprotected;
});

test("E3 the prebuilt server image does not start without the extension file or without the keyring", () => {
  const tag = SERVER, empty = join(dir, "empty"); mkdirSync(empty);
  docker(["build", "-q", "--target", "server", "-t", tag, resolve(jars, "..")]);
  const go = (args: string[]) => { const r = spawnSync("docker", ["run", "--rm", "--network", "none", ...args, tag, "start", "--optimized", "--http-enabled=true", "--hostname-strict=false"], { encoding: "utf8", timeout: 120_000 }); return { status: r.status, out: r.stdout + r.stderr }; };
  const noJar = go(["-v", `${empty}:/opt/keycloak/providers:ro`]), noKeyring = go([]);
  console.log("prebuilt image without the jar:", noJar.status, noJar.out.trim().split("\n")[0].slice(0, 200));
  assert.ok(noJar.status! > 0); assert.match(noJar.out, /provider JAR was updated/);
  assert.ok(noKeyring.status! > 0); assert.match(noKeyring.out, /OTP keyring/);
});

test("E4 after the migration old people sign in with the same authenticator; swapped or altered records do not open", async () => {
  const set = (p: Person, secret: string, data: string) => db.query("update credential set secret_data = $1, credential_data = $2 where user_id = $3 and type = 'otp'", [secret, data, p.id]);
  const row = async (p: Person) => (await db.query("select secret_data s, credential_data d from credential where user_id = $1 and type = 'otp'", [p.id])).rows[0] as { s: string; d: string };
  const moved = await row(people.moved), other = await row(people.import), neo = await row(people.neo);
  await set(people.moved, other.s, other.d); await set(people.neo, neo.s, JSON.stringify({ ...JSON.parse(neo.d), digits: 1 })); // while Keycloak is stopped: it caches credentials
  await start({ extension: true });
  assert.equal(await signIn(people.old), "ok");
  await refused(people.moved, /OTP secret does not open/, await code(people.import)); // an envelope of another person
  await refused(people.neo, /OTP secret does not open/, (await code(people.neo)).slice(-1)); // weaker parameters: a code of one digit
  stop(); await set(people.moved, moved.s, moved.d); await set(people.neo, neo.s, neo.d); await start({ extension: true });
  for (const p of [people.moved, people.neo]) assert.equal(await signIn(p), "ok", p.name);
});

test("E5 realm keys come from files; no private or symmetric realm key is left in the database, also after use", async () => {
  const beforeRows = await keyRows();
  console.log("key rows before:", beforeRows.length);
  assert.ok(beforeRows.length >= 8, "positive control: four generated keys in each of the two realms");
  for (const r of [REALM, "master"]) { createKeystore(r); await useKeystore(r); }
  assert.deepEqual(await keyRows(), []);
  assert.equal(await signIn(people.old), "ok"); assert.equal(await signIn(people.neo), "ok");
  await adminJson(`/${REALM}/users?max=1`);
  // A client that asks for an algorithm without a file key makes Keycloak generate one into the database, although all files are there.
  const web = (await adminJson<any[]>(`/${REALM}/clients?clientId=web`))[0], alg = (v: string) => adminJson(`/${REALM}/clients/${web.id}`, { method: "PUT", body: JSON.stringify({ ...web, attributes: { ...web.attributes, "id.token.signed.response.alg": v } }) });
  await alg("ES256"); await assert.rejects(signIn(people.old), /alg ES256/); await alg("RS256");
  const generated = await keyRows(); console.log("after one sign-in that needs ES256:", generated.map((r) => r.split("/").slice(1).join("/")).join(", "));
  assert.equal(generated.length, 1);
  for (const c of await adminJson<any[]>(`/${REALM}/components?type=org.keycloak.keys.KeyProvider`)) if (c.name.startsWith("fallback-")) await adminJson(`/${REALM}/components/${c.id}`, { method: "DELETE" });
  stop(); await start({ extension: true });
  assert.equal(await signIn(people.moved), "ok", "after a restart");
  assert.deepEqual(await keyRows(), [], "nothing was generated during use");
  assert.ok(!dump().includes(storePassword), "the keystore password is only a vault reference in the database");
  stop();
});

test("E3 wrong key: every code sign-in is refused, nothing is counted, changed or shown; back with the right key", async () => {
  const rows = async () => JSON.stringify((await db.query("select id, secret_data, credential_data from credential where type = 'otp' order by id")).rows), was = await rows();
  keyring("k1", { k1: other });
  assert.match(tool("verify").out, /unreadable=4/); assert.equal(tool("migrate").ok, false);
  // A mix of readable (plain) and unreadable records: nothing at all is changed.
  const keep = (await db.query("select id, secret_data, credential_data from credential where user_id = $1 and type = 'otp'", [people.import.id])).rows[0], plain = otpCredential(people.import.secret, "totp", "BASE32");
  await db.query("update credential set secret_data = $1, credential_data = $2 where id = $3", [plain.secretData, plain.credentialData, keep.id]);
  const mixed = await rows(), attempt = tool("migrate"); assert.equal(attempt.ok, false); assert.match(attempt.out, /plain=1 older-key=0 unreadable=3/); assert.equal(await rows(), mixed);
  await db.query("update credential set secret_data = $1, credential_data = $2 where id = $3", [keep.secret_data, keep.credential_data, keep.id]);
  await start({ extension: true });
  for (const p of [people.old, people.neo]) await refused(p, /OTP secret does not open/);
  const busy = tool("migrate"); assert.equal(busy.ok, false); assert.match(busy.err, /Keycloak is still connected/);
  assert.equal(await rows(), was);
  stop();
});

test("E3 missing key: Keycloak does not start, with and without the file", async () => {
  for (const [what, prepare] of [["no file", () => rmSync(join(dir, "otp", "keyring.json"))], ["primary key missing", () => keyring("k9", { k1 })], ["only null", () => writeFileSync(join(dir, "otp", "keyring.json"), "null")], ["short key", () => keyring("k1", { k1: Buffer.alloc(16, 1).toString("base64") })]] as const) {
    prepare();
    await assert.rejects(start({ extension: true }), /did not start/, what);
    const out = stop();
    assert.match(out, /OTP keyring/, `${what}: the reason is in the log`);
  }
});

test("E4 key change: re-encryption to a new key, then the old key is not needed", async () => {
  keyring("k2", { k1, k2 });
  assert.match(tool("migrate").out, /total=4 plain=0 older-key=4 unreadable=0/);
  keyring("k2", { k2 });
  assert.equal(tool("verify").ok, true);
  await start({ extension: true });
  for (const p of [people.old, people.neo, people.moved]) assert.equal(await signIn(p), "ok", p.name);
  for (const p of Object.values(people)) assert.match(await stored(p), /otpenc\.v1\.k2\./);
  // Moving to another product stays possible, with the key and only on purpose.
  const exported = exportRealm(); assert.deepEqual(exposed(exported), []);
  const opened = tool("decrypt-export", exported); assert.equal(opened.ok, true); assert.deepEqual(exposed(opened.out).sort(), Object.keys(people).sort());
  const back = JSON.parse(opened.out).users.find((u: any) => u.username === "moved").credentials.find((c: any) => c.type === "otp");
  assert.deepEqual([JSON.parse(back.secretData).value, JSON.parse(back.credentialData).secretEncoding], [people.moved.secret, "BASE32"], "exactly the record from before");
  const realm = JSON.parse(exported); realm.federatedUsers = [{ id: "f:x:y", credentials: [realm.users.find((u: any) => u.username === "neo").credentials.find((c: any) => c.type === "otp")] }];
  const leftover = tool("decrypt-export", JSON.stringify(realm)); assert.equal(leftover.ok, false, "an export that still holds an envelope is not handed out"); assert.equal(leftover.out, "");
  stop();
});

test("E5 missing keystore: what Keycloak does by itself, and with its key generators switched off", async () => {
  renameSync(join(dir, "keystores", REALM), join(dir, "keystores", "away"));
  await start({ extension: true });
  const silent = await signIn(people.old).catch(() => "no sign-in page"), rows = await keyRows();
  console.log(`keystore missing, generators on: sign-in "${silent}", keys written to the database: ${rows.length}`);
  stop();
  await db.query("delete from component_config where component_id in (select id from component where name like 'fallback-%')"); await db.query("delete from component where name like 'fallback-%'");
  assert.deepEqual(await keyRows(), []);
  await start({ extension: true, noGenerated: true });
  const strict = await signIn(people.old).catch(() => "no sign-in page");
  console.log(`keystore missing, generators off: sign-in "${strict}"`);
  assert.notEqual(strict, "ok"); assert.deepEqual(await keyRows(), [], "no key is generated into the database");
  stop();
  renameSync(join(dir, "keystores", "away"), join(dir, "keystores", REALM));
  await start({ extension: true, noGenerated: true });
  assert.equal(await signIn(people.old), "ok", "with the files back and the generators off"); assert.deepEqual(await keyRows(), []);
  // A new realm with the generators off: refused in the usual way, possible when the representation already names the key files.
  const bare = `bare-${run}`, ready = `ready-${run}`; createKeystore(ready);
  const refusedRealm = (await admin("", { method: "POST", body: JSON.stringify({ realm: bare, enabled: true }) })).status;
  const components = (await adminJson<any[]>(`/${REALM}/components?type=org.keycloak.keys.KeyProvider`)).map(({ name, providerId, config }) => ({ name, providerId, config: { ...config, keystorePassword: ["${vault.keystore}"], keyPassword: ["${vault.keystore}"] } }));
  const createdRealm = (await admin("", { method: "POST", body: JSON.stringify({ realm: ready, enabled: true, components: { "org.keycloak.keys.KeyProvider": components } }) })).status;
  console.log(`new realm with the generators off: plain request ${refusedRealm}, with file keys ${createdRealm}`);
  assert.notEqual(refusedRealm, 201); assert.equal(createdRealm, 201); assert.deepEqual(await keyRows(), []);
  assert.equal((await (await fetch(`${KC}/realms/${ready}/protocol/openid-connect/certs`)).json()).keys.length, 2, "signature and encryption key from the file");
  stop();
});

test("E1-E5 together: the prebuilt server image (extension built in, file vault, no generators) serves the same people", async () => {
  await start({ extension: true, prebuilt: true });
  for (const p of [people.old, people.neo, people.moved]) assert.equal(await signIn(p), "ok", p.name);
  await enrol("late"); assert.match(await stored(people.late), /otpenc\.v1\.k2\./);
  assert.deepEqual(await keyRows(), []); assert.deepEqual(exposed(dump()), []);
  stop();
});

test("E1+E3 the logs of all these runs hold no seed, key or password", () => {
  assert.ok(logs.length > 1000);
  assert.deepEqual(exposed(logs), []);
  for (const [n, v] of Object.entries({ k1, k2, other, storePassword, adminPassword })) assert.ok(!logs.includes(v), n);
});
