// Shared fixture of the integrated experiments: fresh hardened realm, local identity provider realm, fresh database,
// the synthetic service, and people who already have a second factor (imported). Synthetic data only.
import { execFileSync } from "node:child_process";
import { pbkdf2Sync, randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import pg from "pg";
import type { Browser, BrowserContext, Page } from "playwright-core";
import { KC, admin, adminJson, authRequest, createClient, createRealm, createUser, exchange, launch, smtpSink, startCallbackServer, submitLogin, totp, waitCallback, type Mail } from "./kc-lib.ts";
import { hardenRealm, identityServiceAccount } from "../integrated/hardening.ts";
import { startService } from "../integrated/service.ts";

export const PW = "correct-horse-battery-staple"; // synthetic fixture
const { SPIKE_PG_USER: U, SPIKE_PG_PASSWORD: P, SPIKE_PG_HOST: H, SPIKE_PG_PORT: PT } = process.env;
const url = (u: string, p: string, db: string) => `postgres://${encodeURIComponent(u)}:${encodeURIComponent(p)}@${H}:${PT}/${db}`;
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const base32 = (b: Buffer) => [...b].map((x) => x.toString(2).padStart(8, "0")).join("").match(/.{1,5}/g)!.map((x) => B32[parseInt(x.padEnd(5, "0"), 2)]).join("");
export const OTP_PERIOD = 5; // short period per test credential: every sign-in needs an unused code (codes are single use)

export type Person = { name: string; sub: string; user: string; secret: string; lastStep: number };
export type Options = { stepUp?: string; hold?: string; staleness?: string; approverWait?: string; syncEveryMs?: number; port?: number; smtpPort?: number };

export async function setup(opts: Options = {}) {
  const run = randomBytes(3).toString("hex"), REALM = `int-${run}`, IDP = `int-idp-${run}`, PORT = opts.port ?? 3997;
  const pw = { owner: randomBytes(18).toString("base64url"), app: randomBytes(18).toString("base64url"), auth: randomBytes(18).toString("base64url") };
  const stopCallbacks = await startCallbackServer();
  const smtp = await smtpSink(opts.smtpPort ?? 2525);
  // --- database ---
  const superDb = new pg.Client({ connectionString: url(U!, P!, "spike_admin") }); await superDb.connect();
  await superDb.query("set log_statement = 'none'; set log_min_error_statement = panic");
  await superDb.query("drop database if exists idint_test with (force)");
  for (const r of ["idint_app", "idint_auth", "idint_owner"]) if ((await superDb.query("select 1 from pg_roles where rolname = $1", [r])).rowCount) await superDb.query(`drop role ${r}`);
  for (const r of ["owner", "app", "auth"] as const) await superDb.query(`create role idint_${r} login nosuperuser nobypassrls password '${pw[r]}'`);
  await superDb.query("create database idint_test owner idint_owner");
  const ownerDb = new pg.Client({ connectionString: url("idint_owner", pw.owner, "idint_test") }); await ownerDb.connect();
  await ownerDb.query(readFileSync(resolve(import.meta.dirname, "../integrated/schema.sql"), "utf8"));
  await ownerDb.query(`insert into sec.policy values (true, $1, $2, $3, '1 hour', $4)`, [opts.staleness ?? "60 seconds", opts.stepUp ?? "300 seconds", opts.hold ?? "1 hour", opts.approverWait ?? "0"]);
  const appDb = new pg.Client({ connectionString: url("idint_app", pw.app, "idint_test") }); await appDb.connect();
  // --- Keycloak ---
  execFileSync("docker", ["exec", "foundation-spikes-keycloak-1", "sh", "-c", "mkdir -p /opt/keycloak/data/password-blacklists && printf 'correct-horse-battery-staple-leaked\\nsummer-holiday-2026-password\\n' > /opt/keycloak/data/password-blacklists/spike-leaked.txt"]);
  await createRealm(REALM, { smtpServer: { host: "host.docker.internal", port: String(opts.smtpPort ?? 2525), from: "identity@example.test", auth: "false", ssl: "false", starttls: "false" } });
  const flows = await hardenRealm(REALM);
  const minAcr = { "minimum.acr.value": "g2" };
  const svcClient = await createClient(REALM, "svc", { redirectUris: [`http://localhost:${PORT}/callback`], attributes: { ...minAcr, "pkce.code.challenge.method": "S256",
    "backchannel.logout.url": `http://host.docker.internal:${PORT}/backchannel-logout`, "backchannel.logout.session.required": "true" } });
  const c = await createClient(REALM, "web", { attributes: { ...minAcr, "pkce.code.challenge.method": "S256" } });
  const web = { clientId: "web", ...c };
  for (const [name, config] of [["api-audience", { "included.custom.audience": "spike-api" }], ["svc-audience", { "included.client.audience": "svc" }]] as const)
    await adminJson(`/${REALM}/clients/${c.id}/protocol-mappers/models`, { method: "POST", body: JSON.stringify({ name, protocol: "openid-connect", protocolMapper: "oidc-audience-mapper",
      config: { ...config, "access.token.claim": "true", "introspection.token.claim": "true" } }) });
  const identityClient = await identityServiceAccount(REALM);
  await createRealm(IDP);
  const broker = await createClient(IDP, "spike-broker", { redirectUris: [`${KC}/realms/${REALM}/broker/local-idp/endpoint`] });
  const inner = `http://localhost:8080/realms/${IDP}/protocol/openid-connect`;
  await adminJson(`/${REALM}/identity-provider/instances`, { method: "POST", body: JSON.stringify({ alias: "local-idp", providerId: "oidc", enabled: true, trustEmail: false, storeToken: false,
    firstBrokerLoginFlowAlias: flows.firstBroker, postBrokerLoginFlowAlias: flows.postBroker,
    config: { authorizationUrl: `${KC}/realms/${IDP}/protocol/openid-connect/auth`, tokenUrl: `${inner}/token`, jwksUrl: `${inner}/certs`, issuer: `${KC}/realms/${IDP}`, useJwksUrl: "true",
      validateSignature: "true", clientId: "spike-broker", clientSecret: broker.secret, clientAuthMethod: "client_secret_post", pkceEnabled: "true", pkceMethod: "S256", defaultScope: "openid email profile", syncMode: "IMPORT" } }) });

  const svc = await startService({ port: PORT, kc: KC, realm: REALM, client: { clientId: "svc", secret: svcClient.secret }, identityClient, apiAudience: "spike-api",
    authDbUrl: url("idint_auth", pw.auth, "idint_test"), appDbUrl: url("idint_app", pw.app, "idint_test"), mode: "server-session", syncEveryMs: opts.syncEveryMs ?? 1000, linkProviders: ["local-idp"] });
  const browser: Browser = await launch();

  /** Our user + Keycloak user + link. `factor: "otp"` imports a TOTP with a known synthetic seed. The credentials are two days
   * old, as of a person who has been using the system; `fresh: true` sets the password now. */
  async function person(name: string, o: { factor?: "otp" | "none"; password?: string | null; email?: string; fresh?: boolean } = {}): Promise<Person> {
    const raw = randomBytes(15).toString("base64url"); // Keycloak uses the characters of the stored value as the key
    const old = Date.now() - 2 * 86400_000, salt = randomBytes(16);
    const credentials: unknown[] = (o.factor ?? "otp") === "otp" ? [{ type: "otp", userLabel: "test", createdDate: old - 1000, secretData: JSON.stringify({ value: raw }), credentialData: JSON.stringify({ subType: "totp", digits: 6, counter: 0, period: OTP_PERIOD, algorithm: "HmacSHA1" }) }] : [];
    if (o.password !== null && !o.fresh) credentials.push({ type: "password", createdDate: old, credentialData: JSON.stringify({ hashIterations: 1000, algorithm: "pbkdf2-sha512", additionalParameters: {} }),
      secretData: JSON.stringify({ value: pbkdf2Sync(o.password ?? PW, salt, 1000, 64, "sha512").toString("base64"), salt: salt.toString("base64"), additionalParameters: {} }) });
    const r = await admin(`/${REALM}/partialImport`, { method: "POST", body: JSON.stringify({ ifResourceExists: "FAIL", users: [{ username: name, email: o.email ?? `${name}@example.test`, firstName: "Synthetic", lastName: "User", emailVerified: true, enabled: true, credentials,
      realmRoles: [`default-roles-${REALM}`] /* an import does not assign it by itself */ }] }) });
    assert.equal(r.status, 200, await r.text());
    const sub = (await adminJson<any[]>(`/${REALM}/users?username=${name}&exact=true`))[0].id;
    if (o.password !== null && o.fresh) assert.equal((await admin(`/${REALM}/users/${sub}/reset-password`, { method: "PUT", body: JSON.stringify({ type: "password", value: o.password ?? PW, temporary: false }) })).status, 204);
    const user = (await ownerDb.query("insert into core.app_user default values returning id")).rows[0].id;
    await ownerDb.query("insert into core.identity_link (issuer, subject, user_id) values ($1, $2, $3)", [`${KC}/realms/${REALM}`, sub, user]);
    return { name, sub, user, secret: base32(Buffer.from(raw)), lastStep: 0 };
  }
  /** An unused code of this person (waits for the next period if needed). */
  async function code(p: Person): Promise<string> {
    const step = () => Math.floor(Date.now() / 1000 / OTP_PERIOD);
    while (step() <= p.lastStep || Date.now() / 1000 % OTP_PERIOD > OTP_PERIOD - 1.5) await sleep(200);
    p.lastStep = step();
    return totp(p.secret, 0, OTP_PERIOD);
  }
  async function fillOtp(page: Page, p: Person): Promise<void> {
    await page.waitForSelector("#otp", { timeout: 10000 });
    await page.fill("#otp", await code(p));
    await page.click("#kc-login");
  }
  async function signIn(p: Person, o: { query?: string; password?: string; ctx?: BrowserContext; expect?: RegExp } = {}): Promise<{ ctx: BrowserContext; page: Page; cookie: string }> {
    const ctx = o.ctx ?? await browser.newContext({ locale: "en-US" });
    const page = await ctx.newPage();
    await page.goto(`${svc.base}/login${o.query ?? ""}`);
    if (await page.locator("#username").count()) await submitLogin(page, p.name, o.password ?? PW);
    else if (await page.locator("#password").count()) { await page.fill("#password", o.password ?? PW); await page.click("#kc-login"); }
    if (!/\/callback/.test(page.url())) await fillOtp(page, p);
    await page.waitForURL(/\/callback/, { timeout: 15000 });
    const text = await page.locator("body").innerText();
    assert.match(text, o.expect ?? /signedIn/, `sign-in of ${p.name}: ${text} (sync: ${svc.sync.lastError})`);
    if (o.expect) return { ctx, page, cookie: "" };
    return { ctx, page, cookie: await sidOf(ctx) };
  }
  const sidOf = async (ctx: BrowserContext) => {
    const sid = (await ctx.cookies(svc.base)).find((x) => x.name === "sid");
    assert.ok(sid?.httpOnly, "HttpOnly session cookie");
    return `sid=${sid!.value}`;
  };
  const call = async (path: string, headers: Record<string, string>, init: RequestInit = {}) => {
    const r = await fetch(`${svc.base}${path}`, { ...init, redirect: "manual", headers: { ...headers, ...(init.headers ?? {}) } });
    return { status: r.status, body: await r.json().catch(() => null) as any, headers: r.headers };
  };
  const post = (path: string, cookie: string, body: unknown = {}) => call(path, { cookie, "content-type": "application/json" }, { method: "POST", body: JSON.stringify(body) });
  async function tokens(p: Person): Promise<any> {
    const ctx = await browser.newContext({ locale: "en-US" });
    try {
      const page = await ctx.newPage(), req = authRequest(REALM, "web", { acr_values: "g2" });
      await page.goto(req.url); await submitLogin(page, p.name, PW); await fillOtp(page, p);
      const cb = await waitCallback(req.state);
      return (await exchange(REALM, web, cb.searchParams.get("code")!, req.verifier)).json;
    } finally { await ctx.close(); }
  }
  const messages = async (p: Person) => (await ownerDb.query("select kind from comm.message_request where user_id = $1 order by id", [p.user])).rows.map((r) => r.kind as string);
  const waitMail = async (from: number, to: string): Promise<Mail> => {
    for (let i = 0; i < 60; i++) { const m = smtp.mails.slice(from).find((x) => x.to.join(",").includes(to)); if (m) return m; await sleep(150); }
    throw new Error(`no mail for ${to}`);
  };
  const close = async () => {
    await svc.close(); await browser.close(); await stopCallbacks(); await smtp.close();
    await appDb.end(); await ownerDb.end();
    if (process.env.KEEP_DB !== "1") { await superDb.query("drop database if exists idint_test with (force)"); for (const r of ["idint_app", "idint_auth", "idint_owner"]) await superDb.query(`drop role if exists ${r}`); }
    await superDb.end();
    for (const r of [REALM, IDP]) await admin(`/${r}`, { method: "DELETE" });
  };
  const A = randomUUID(), B = randomUUID();
  await ownerDb.query("insert into core.business values ($1, 'A'), ($2, 'B')", [A, B]);
  await ownerDb.query("insert into core.business_policy values ($1, false), ($2, false)", [A, B]);
  const fx = new pg.Client({ connectionString: url(U!, P!, "idint_test") }); await fx.connect();
  await fx.query("insert into ledger.business_order values ($1, gen_random_uuid(), '10.10', 'TRY'), ($1, gen_random_uuid(), '20.20', 'TRY'), ($2, gen_random_uuid(), '99.99', 'USD')", [A, B]);
  await fx.end();
  const member = (p: Person, business: string, role: string) => ownerDb.query("insert into core.membership (user_id, business_id, role) values ($1, $2, $3)", [p.user, business, role]);
  const idpUser = (name: string, email = `${name}@example.test`) => createUser(IDP, name, PW, { email });
  // --- helpers of the lifecycle and linking tests ---
  const orders = (cookie: string, business = A) => call(`/api/b/${business}/orders`, { cookie });
  const creds = (p: Person) => adminJson<any[]>(`/${REALM}/users/${p.sub}/credentials`);
  const links = (p: Person) => adminJson<any[]>(`/${REALM}/users/${p.sub}/federated-identity`);
  const strong = async (p: Person) => (await creds(p)).filter((x) => x.type === "otp" || x.type === "webauthn-passwordless");
  const newCtx = () => browser.newContext({ locale: "en-US" });
  const blocks = async (p: Person): Promise<string[]> => (await ownerDb.query("select blocks from sec.account_state where user_id = $1", [p.user])).rows[0]?.blocks ?? [];
  /** The state that our service has seen and acted on (normally from a sign-in). */
  const see = (p: Person) => svc.sync.reconcileUser(p.user, p.sub);
  const endWait = (p: Person) => ownerDb.query("update sec.account_state set hold_until = null where user_id = $1", [p.user]); // the waiting period passes
  async function until(what: string, fn: () => Promise<boolean>, ms = 15000): Promise<number> {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { if (await fn()) return Date.now() - t0; await sleep(50); }
    throw new Error(`not reached: ${what} (sync: ${svc.sync.lastError})`);
  }
  return { orders, creds, links, strong, newCtx, blocks, see, endWait, until, REALM, IDP, A, B, svc, browser, web, smtp, superDb, ownerDb, appDb, flows, person, member, idpUser, code, fillOtp, signIn, sidOf, call, post, tokens, messages, waitMail, close,
    svcSecret: svcClient.secret, identityClient, PORT, SMTP_PORT: opts.smtpPort ?? 2525,
    connect: async (role: "owner" | "app" | "auth") => { const x = new pg.Client({ connectionString: url(`idint_${role}`, pw[role], "idint_test") }); await x.connect(); return x; },
    dbUrl: (role: "owner" | "app" | "auth") => url(`idint_${role}`, pw[role], "idint_test") };
}
export const text = async (page: Page) => (await page.locator("body").innerText()).replace(/\s+/g, " ");
export type Fixture = Awaited<ReturnType<typeof setup>>;
