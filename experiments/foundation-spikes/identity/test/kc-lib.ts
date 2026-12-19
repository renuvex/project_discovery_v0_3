// Shared helpers for the browser-based Keycloak experiment (round 2). Synthetic users, fresh realms per run.
// The browser is the locally installed Chrome (channel "chrome") with a fresh temporary profile, driven by playwright-core;
// no browser is downloaded and the user's own Chrome profile is not touched. Passkeys use Chrome's virtual WebAuthn
// authenticator (DevTools protocol): this proves protocol behaviour, not the security of real devices (no G4 evidence).
import { createHash, createHmac, createPublicKey, randomBytes, verify } from "node:crypto";
import { copyFileSync, mkdirSync } from "node:fs";
import net from "node:net";
import http from "node:http";
import { join } from "node:path";
import { chromium, type Browser, type BrowserContext, type CDPSession, type Page } from "playwright-core";

// WebAuthn needs a domain RP ID (an IP address is not allowed), so the browser and the API both use "localhost".
export let KC = "http://localhost:8180";
let adminPassword = process.env.KEYCLOAK_ADMIN_PASSWORD!;
/** Points every helper at another Keycloak instance (provider move, K15). Importers see the new value of KC. */
export function useKeycloak(url: string, password: string): void { KC = url; adminPassword = password; tokenCache = null; jwksCache.clear(); }
export const REDIRECT = "http://localhost:3998/cb";

let tokenCache: { token: string; exp: number } | null = null;
async function adminToken(): Promise<string> {
  if (tokenCache && tokenCache.exp > Date.now() + 5000) return tokenCache.token;
  const r = await fetch(`${KC}/realms/master/protocol/openid-connect/token`, { method: "POST",
    body: new URLSearchParams({ grant_type: "password", client_id: "admin-cli", username: "spike-admin", password: adminPassword }) });
  const j = await r.json();
  tokenCache = { token: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return j.access_token;
}

export async function admin(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`${KC}/admin/realms${path}`, { ...init, headers: { authorization: `Bearer ${await adminToken()}`, "content-type": "application/json", ...(init.headers ?? {}) } });
}
export async function adminJson<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const r = await admin(path, init);
  if (!r.ok) throw new Error(`admin ${init.method ?? "GET"} ${path}: ${r.status} ${await r.text()}`);
  const text = await r.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export async function createRealm(realm: string, extra: object = {}): Promise<void> {
  await adminJson("", { method: "POST", body: JSON.stringify({ realm, enabled: true, ...extra }) });
  // K2 trial: the same suites with realm keys from files (folder of keycloak-otp-encryption/compose.yml, main instance only).
  const files = process.env.KC_FILE_KEYS;
  if (!files || KC !== "http://localhost:8180") return;
  mkdirSync(join(files, "keystores", realm), { recursive: true });
  copyFileSync(join(files, "template.p12"), join(files, "keystores", realm, "keys.p12"));
  copyFileSync(join(files, "template-password"), join(files, "vault", `${realm}_keystore`));
  await useKeystore(realm);
}

/** Realm keys from <keystores>/<realm>/keys.p12 (aliases sig, enc, hmac, aes); removes every other key provider of the realm. */
export async function useKeystore(realm: string): Promise<void> {
  const type = "org.keycloak.keys.KeyProvider", { id } = await adminJson(`/${realm}`), old = await adminJson<any[]>(`/${realm}/components?type=${type}`);
  for (const [alias, algorithm, keyUse] of [["sig", "RS256", "SIG"], ["enc", "RSA-OAEP", "ENC"], ["hmac", "HS512", "SIG"], ["aes", "AES", "ENC"]])
    await adminJson(`/${realm}/components`, { method: "POST", body: JSON.stringify({ name: `file-${alias}`, parentId: id, providerId: "java-keystore", providerType: type, config: { priority: ["200"], enabled: ["true"], active: ["true"],
      algorithm: [algorithm], keyUse: [keyUse], keystore: ["keys.p12"], keystoreType: ["PKCS12"], keystorePassword: ["${vault.keystore}"], keyAlias: [alias], keyPassword: ["${vault.keystore}"] } }) });
  for (const c of old) { await adminJson(`/${realm}/components/${c.id}`, { method: "DELETE" }); tokenCache = null; /* in "master" the admin token was signed with a removed key */ }
  jwksCache.clear();
}

export async function createClient(realm: string, clientId: string, extra: object = {}): Promise<{ id: string; secret: string }> {
  const r = await admin(`/${realm}/clients`, { method: "POST", body: JSON.stringify({
    clientId, protocol: "openid-connect", publicClient: false, standardFlowEnabled: true, directAccessGrantsEnabled: false,
    redirectUris: [REDIRECT], webOrigins: [], attributes: { "pkce.code.challenge.method": "S256", "post.logout.redirect.uris": REDIRECT }, ...extra }) });
  if (r.status !== 201) throw new Error(`client: ${r.status} ${await r.text()}`);
  const id = r.headers.get("location")!.split("/").pop()!;
  const { value } = await adminJson(`/${realm}/clients/${id}/client-secret`);
  return { id, secret: value };
}

export async function createUser(realm: string, username: string, password: string | null, extra: object = {}): Promise<string> {
  const r = await admin(`/${realm}/users`, { method: "POST", body: JSON.stringify({ username, email: `${username}@example.test`,
    firstName: "Synthetic", lastName: "User", emailVerified: true, enabled: true, ...extra }) });
  if (r.status !== 201) throw new Error(`user: ${r.status} ${await r.text()}`);
  const id = r.headers.get("location")!.split("/").pop()!;
  if (password) {
    const p = await admin(`/${realm}/users/${id}/reset-password`, { method: "PUT", body: JSON.stringify({ type: "password", value: password, temporary: false }) });
    if (p.status !== 204) throw new Error(`password: ${p.status} ${await p.text()}`);
  }
  return id;
}

// --- OIDC (authorization code + PKCE) ---------------------------------------------------------------------------

export const b64url = (b: Buffer) => b.toString("base64url");
export function pkce() {
  const verifier = b64url(randomBytes(32));
  return { verifier, challenge: b64url(createHash("sha256").update(verifier).digest()) };
}

export type AuthRequest = { url: string; state: string; nonce: string; verifier: string };
export function authRequest(realm: string, clientId: string, extra: Record<string, string> = {}): AuthRequest {
  const { verifier, challenge } = pkce();
  const state = b64url(randomBytes(16)), nonce = b64url(randomBytes(16));
  const q = new URLSearchParams({ client_id: clientId, response_type: "code", scope: "openid", redirect_uri: REDIRECT, state, nonce,
    code_challenge: challenge, code_challenge_method: "S256", ...extra });
  return { url: `${KC}/realms/${realm}/protocol/openid-connect/auth?${q}`, state, nonce, verifier };
}

export async function tokenRequest(realm: string, body: Record<string, string>) {
  const r = await fetch(`${KC}/realms/${realm}/protocol/openid-connect/token`, { method: "POST", body: new URLSearchParams(body) });
  return { status: r.status, json: await r.json() as any };
}

export async function exchange(realm: string, client: { clientId: string; secret: string }, code: string, verifier: string) {
  return tokenRequest(realm, { grant_type: "authorization_code", code, redirect_uri: REDIRECT, client_id: client.clientId, client_secret: client.secret, code_verifier: verifier });
}

const jwksCache = new Map<string, any>();
/** Verifies an RS256 JWT against the realm JWKS and checks iss, aud, exp and (optionally) nonce. Throws on failure. */
export async function verifyJwt(token: string, opts: { realm: string; audience: string; nonce?: string; issuer?: string }): Promise<any> {
  const [h, p, s] = token.split(".");
  const header = JSON.parse(Buffer.from(h, "base64url").toString());
  if (header.alg !== "RS256") throw new Error(`alg ${header.alg} not allowed`);
  const jwksUrl = `${KC}/realms/${opts.realm}/protocol/openid-connect/certs`;
  if (!jwksCache.has(jwksUrl)) jwksCache.set(jwksUrl, await (await fetch(jwksUrl)).json());
  const jwk = jwksCache.get(jwksUrl).keys.find((k: any) => k.kid === header.kid);
  if (!jwk) throw new Error("unknown kid");
  if (!verify("RSA-SHA256", Buffer.from(`${h}.${p}`), createPublicKey({ key: jwk, format: "jwk" }), Buffer.from(s, "base64url"))) throw new Error("bad signature");
  const claims = JSON.parse(Buffer.from(p, "base64url").toString());
  const issuer = opts.issuer ?? `${KC}/realms/${opts.realm}`;
  if (claims.iss !== issuer) throw new Error(`iss ${claims.iss}`);
  const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!aud.includes(opts.audience)) throw new Error(`aud ${aud}`);
  if (claims.exp * 1000 < Date.now()) throw new Error("expired");
  if (opts.nonce !== undefined && claims.nonce !== opts.nonce) throw new Error("nonce");
  return claims;
}

// --- browser ----------------------------------------------------------------------------------------------------

export async function launch(): Promise<Browser> {
  // Keycloak is published on 127.0.0.1 only; keep the "localhost" origin (needed as WebAuthn RP ID) but never try ::1.
  return chromium.launch({ channel: "chrome", headless: true, args: ["--host-resolver-rules=MAP localhost 127.0.0.1,MAP *.localhost 127.0.0.1"] });
}

// Real local callback server (loopback only): redirects reach it exactly as they would reach our application.
const callbacks: URL[] = [];
const waiters: Array<{ match: (u: URL) => boolean; resolve: (u: URL) => void }> = [];
let callbackServer: http.Server | null = null;
export async function startCallbackServer(): Promise<() => Promise<void>> {
  callbackServer = http.createServer((req, res) => {
    const u = new URL(req.url!, REDIRECT);
    const w = waiters.findIndex((x) => x.match(u));
    if (w >= 0) waiters.splice(w, 1)[0].resolve(u); else callbacks.push(u);
    res.writeHead(200, { "content-type": "text/plain" }).end("callback");
  });
  await new Promise<void>((r) => callbackServer!.listen(3998, "127.0.0.1", () => r()));
  return () => new Promise((r) => callbackServer!.close(() => r()));
}
/** Waits for the callback whose state matches (or the next one when no state is given). */
export function waitCallback(state?: string, timeoutMs = 15000): Promise<URL> {
  const match = (u: URL) => state === undefined || u.searchParams.get("state") === state;
  const i = callbacks.findIndex(match);
  if (i >= 0) return Promise.resolve(callbacks.splice(i, 1)[0]);
  return new Promise((resolve, reject) => {
    const waiter = { match, resolve: (u: URL) => { clearTimeout(t); resolve(u); } };
    const t = setTimeout(() => {
      const i = waiters.indexOf(waiter);
      if (i >= 0) waiters.splice(i, 1); // a timed-out waiter must not swallow a later callback
      reject(new Error(`no callback for state ${state}`));
    }, timeoutMs);
    waiters.push(waiter);
  });
}

export async function newPage(ctx: BrowserContext): Promise<{ page: Page; callback: (state?: string) => Promise<URL> }> {
  const page = await ctx.newPage();
  return { page, callback: (state?: string) => waitCallback(state) };
}

export async function submitLogin(page: Page, username: string, password: string): Promise<void> {
  await page.fill("#username", username);
  if (await page.locator("#password").count()) {
    await page.fill("#password", password);
  } else {
    await page.click("#kc-login");
    await page.fill("#password", password);
  }
  await page.click("#kc-login");
}

/** Adds a CTAP2 platform authenticator with resident keys; `uv` decides whether user verification succeeds. */
export async function virtualAuthenticator(page: Page, uv = true): Promise<{ cdp: CDPSession; id: string }> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("WebAuthn.enable", { enableUI: false });
  const { authenticatorId } = await cdp.send("WebAuthn.addVirtualAuthenticator", { options: {
    protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: uv, automaticPresenceSimulation: true } });
  return { cdp, id: authenticatorId };
}

export function totp(secretB32: string, offsetSteps = 0, period = 30): string {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const c of secretB32.replace(/[\s=]/g, "").toUpperCase()) bits += A.indexOf(c).toString(2).padStart(5, "0");
  const key = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
  const buf = Buffer.alloc(8); buf.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 1000 / period) + offsetSteps));
  const h = createHmac("sha1", key).update(buf).digest();
  const o = h[h.length - 1] & 0xf;
  return String(((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000)).padStart(6, "0");
}
export const nextStep = () => new Promise((r) => setTimeout(r, (30 - (Math.floor(Date.now() / 1000) % 30) + 1) * 1000));

// --- local SMTP sink (stands in for our communication service, D-035) ---------------------------------------------

export type Mail = { from: string; to: string[]; raw: string; text: string; subject: string };
export function smtpSink(port: number): Promise<{ mails: Mail[]; close: () => Promise<void> }> {
  const mails: Mail[] = [];
  const server = net.createServer((sock) => {
    let buf = "", inData = false, from = "", to: string[] = [];
    sock.write("220 spike-smtp\r\n");
    sock.on("data", (d) => {
      buf += d.toString("latin1");
      for (;;) {
        if (inData) {
          const end = buf.indexOf("\r\n.\r\n");
          if (end < 0) return;
          const raw = buf.slice(0, end); buf = buf.slice(end + 5); inData = false;
          mails.push({ from, to, raw, text: decodeMail(raw), subject: decodeSubject(raw) });
          sock.write("250 queued\r\n");
          continue;
        }
        const nl = buf.indexOf("\r\n");
        if (nl < 0) return;
        const line = buf.slice(0, nl); buf = buf.slice(nl + 2);
        const cmd = line.slice(0, 4).toUpperCase();
        if (cmd === "EHLO" || cmd === "HELO") sock.write("250 spike-smtp\r\n");
        else if (cmd === "MAIL") { from = line.slice(10); to = []; sock.write("250 ok\r\n"); }
        else if (cmd === "RCPT") { to.push(line.slice(8)); sock.write("250 ok\r\n"); }
        else if (cmd === "DATA") { inData = true; sock.write("354 go\r\n"); }
        else if (cmd === "QUIT") { sock.end("221 bye\r\n"); }
        else sock.write("250 ok\r\n");
      }
    });
  });
  return new Promise((res) => server.listen(port, "127.0.0.1", () => res({ mails, close: () => new Promise((r) => server.close(() => r())) })));
}

function decodeSubject(raw: string): string {
  const m = /^Subject: (.*(?:\r\n[ \t].*)*)/m.exec(raw);
  if (!m) return "";
  return m[1].replace(/\r\n[ \t]/g, "").replace(/=\?([^?]+)\?([BQ])\?([^?]*)\?=/gi, (_, cs, enc, t) =>
    enc.toUpperCase() === "B" ? Buffer.from(t, "base64").toString("utf8") : decodeQP(t.replace(/_/g, " ")));
}
function decodeQP(s: string): string {
  const bytes = s.replace(/=\r?\n/g, "").replace(/=([0-9A-F]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
  return Buffer.from(bytes, "latin1").toString("utf8");
}
function decodeMail(raw: string): string {
  // text/plain part, quoted-printable or base64
  const parts = raw.split(/\r\n--[^\r\n]+\r\n/);
  for (const part of parts) {
    if (!/Content-Type: text\/plain/i.test(part)) continue;
    const [head, ...body] = part.split("\r\n\r\n");
    const text = body.join("\r\n\r\n");
    if (/Content-Transfer-Encoding: base64/i.test(head)) return Buffer.from(text.replace(/\s+/g, ""), "base64").toString("utf8");
    if (/Content-Transfer-Encoding: quoted-printable/i.test(head)) return decodeQP(text);
    return text;
  }
  return decodeQP(raw);
}
export const linkIn = (text: string) => (/(https?:\/\/[^\s"<>]+)/.exec(text) ?? [])[1]?.replace(/&amp;/g, "&");
