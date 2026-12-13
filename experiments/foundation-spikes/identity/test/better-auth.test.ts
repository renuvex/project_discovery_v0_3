// Identity experiment: Better Auth 1.7.30 (library, in-process, PostgreSQL 18 via pg). Protocol: research note §6.
// Telemetry is disabled explicitly; every outgoing socket is recorded and must stay on the loopback interface.
// Synthetic users; e-mail goes to an in-memory capture (D-035: our communication layer owns delivery).
// Run: node --env-file=../.env --test test/better-auth.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import { createHmac, randomBytes } from "node:crypto";
import pg from "pg";
import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins";
import { getMigrations } from "better-auth/db/migration";

// --- outbound network recording (before any library code runs a request) ---
const destinations: string[] = [];
const origConnect = net.Socket.prototype.connect;
(net.Socket.prototype as any).connect = function (this: net.Socket, ...args: any[]) {
  const o = args[0];
  destinations.push(typeof o === "object" ? `${o.host ?? o.path ?? "?"}:${o.port ?? ""}` : `${args[1] ?? "localhost"}:${o}`);
  return (origConnect as any).apply(this, args);
};

const mails: Array<{ kind: string; to: string; token: string }> = [];
const run = randomBytes(3).toString("hex");
let admin: pg.Client;
const pools: pg.Pool[] = [];

function serverUrl(db: string) {
  const { SPIKE_PG_USER: u, SPIKE_PG_PASSWORD: p, SPIKE_PG_HOST: h, SPIKE_PG_PORT: port } = process.env;
  return `postgres://${u}:${encodeURIComponent(p!)}@${h}:${port}/${db}`;
}

async function makeAuth(realm: "customer" | "staff") {
  const pool = new pg.Pool({ connectionString: serverUrl("ba_test"), options: `-c search_path=ba_${realm}`, max: 4 });
  pools.push(pool);
  const auth = betterAuth({
    appName: `spike-${realm}`,
    baseURL: "http://127.0.0.1:3999",
    secret: `${process.env.BETTER_AUTH_SECRET}-${realm}`,
    database: pool,
    telemetry: { enabled: false },
    advanced: { cookiePrefix: `spike-${realm}` },
    account: { accountLinking: { enabled: false } },
    emailAndPassword: {
      enabled: true, minPasswordLength: 15, maxPasswordLength: 64, requireEmailVerification: true,
      sendResetPassword: async ({ user, token }: any) => { mails.push({ kind: "reset", to: user.email, token }); },
    },
    emailVerification: {
      sendOnSignUp: true,
      sendVerificationEmail: async ({ user, token }: any) => { mails.push({ kind: "verify", to: user.email, token }); },
    },
    plugins: [twoFactor({ issuer: "spike" })],
  });
  const { runMigrations } = await getMigrations(auth.options);
  await runMigrations();
  return auth;
}

const base32 = (s: string) => {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; let bits = "";
  for (const c of s.replace(/=+$/, "").toUpperCase()) bits += A.indexOf(c).toString(2).padStart(5, "0");
  return Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
};
function totp(secretB32: string) {
  const buf = Buffer.alloc(8); buf.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 1000 / 30)));
  const h = createHmac("sha1", base32(secretB32)).update(buf).digest();
  const o = h[h.length - 1] & 0xf;
  return String(((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000)).padStart(6, "0");
}
const cookieHeader = (headers: Headers) => {
  const set = (headers as any).getSetCookie?.() ?? [];
  return new Headers({ cookie: set.map((c: string) => c.split(";")[0]).join("; ") });
};

let customer: Awaited<ReturnType<typeof makeAuth>>, staff: Awaited<ReturnType<typeof makeAuth>>;
let totpReuse = "not run";

before(async () => {
  admin = new pg.Client({ connectionString: serverUrl("spike_admin") });
  await admin.connect();
  await admin.query("drop database if exists ba_test with (force)");
  await admin.query("create database ba_test");
  const c = new pg.Client({ connectionString: serverUrl("ba_test") }); await c.connect();
  await c.query("create schema ba_customer; create schema ba_staff;"); await c.end();
  customer = await makeAuth("customer");
  staff = await makeAuth("staff");
});

after(async () => {
  for (const p of pools) await p.end();
  await admin?.end();
  (net.Socket.prototype as any).connect = origConnect;
});

async function signUpVerified(auth: typeof customer, email: string, password: string) {
  await auth.api.signUpEmail({ body: { email, password, name: "Synthetic User" } });
  const m = mails.filter((x) => x.kind === "verify" && x.to === email).pop()!;
  await auth.api.verifyEmail({ query: { token: m.token } });
}
async function signIn(auth: typeof customer, email: string, password: string) {
  const r: any = await auth.api.signInEmail({ body: { email, password }, returnHeaders: true });
  return { body: r.response, headers: cookieHeader(r.headers) };
}

test("K2 password length policy: fewer than 15 characters is rejected", async () => {
  await assert.rejects(customer.api.signUpEmail({ body: { email: `short-${run}@example.test`, password: "Short-pass-1", name: "S" } }),
    (e: any) => /PASSWORD_TOO_SHORT/.test(JSON.stringify(e.body ?? e.message)));
  // Positive control: a 15-character password is accepted.
  await customer.api.signUpEmail({ body: { email: `ok15-${run}@example.test`, password: "fifteen-chars-x", name: "S" } });
});

test("K3 e-mail verification is required before sign-in; K14 mail goes through our capture (no provider of its own)", async () => {
  const email = `verify-${run}@example.test`;
  await customer.api.signUpEmail({ body: { email, password: "correct-horse-battery-staple", name: "S" } });
  await assert.rejects(customer.api.signInEmail({ body: { email, password: "correct-horse-battery-staple" } }),
    (e: any) => /EMAIL_NOT_VERIFIED/.test(JSON.stringify(e.body ?? e.message)));
  assert.ok(mails.some((m) => m.kind === "verify" && m.to === email));
});

test("K3 TOTP: after enrolment, a password-only sign-in yields no session; the code completes it; backup codes are single-use (reuse checked below)", async () => {
  const email = `totp-${run}@example.test`, password = "correct-horse-battery-staple-totp";
  await signUpVerified(customer, email, password);
  const s1 = await signIn(customer, email, password);
  const en: any = await customer.api.enableTwoFactor({ body: { password }, headers: s1.headers });
  const secret = new URL(en.totpURI).searchParams.get("secret")!;
  await customer.api.verifyTOTP({ body: { code: totp(secret) }, headers: s1.headers }); // activates 2FA
  // New sign-in: password alone must not create a session.
  const s2 = await signIn(customer, email, password);
  assert.equal(s2.body.twoFactorRedirect, true);
  assert.equal(await customer.api.getSession({ headers: s2.headers }), null);
  // Wait for the next 30-second step so the activation code is not the one we test reuse with.
  await new Promise((r) => setTimeout(r, (30 - (Math.floor(Date.now() / 1000) % 30) + 1) * 1000));
  const code = totp(secret);
  const done: any = await customer.api.verifyTOTP({ body: { code }, headers: s2.headers, returnHeaders: true });
  const session = await customer.api.getSession({ headers: cookieHeader(done.headers) });
  assert.ok(session?.user?.email === email, "TOTP completes the sign-in");
  const s3 = await signIn(customer, email, password);
  // "accepted" only when the reused code actually produced a valid session.
  const reuse = await customer.api.verifyTOTP({ body: { code }, headers: s3.headers, returnHeaders: true }).then(
    async (r: any) => ((await customer.api.getSession({ headers: cookieHeader(r.headers) }))?.user?.email === email ? "accepted" : "no session"),
    () => "rejected");
  totpReuse = reuse;
  // Backup code: first use works, second use fails.
  const backup = en.backupCodes[0];
  const s4 = await signIn(customer, email, password);
  await customer.api.verifyBackupCode({ body: { code: backup }, headers: s4.headers });
  const s5 = await signIn(customer, email, password);
  await assert.rejects(customer.api.verifyBackupCode({ body: { code: backup }, headers: s5.headers }));
});

test("K2 TOTP reuse: the same code within its 30-second window must be rejected", () => {
  assert.equal(totpReuse, "rejected", `observed: ${totpReuse}`);
});

test("K11 session revocation: a revoked session is invalid on the next request", async () => {
  const email = `rev-${run}@example.test`, password = "correct-horse-battery-staple-rev";
  await signUpVerified(customer, email, password);
  const a = await signIn(customer, email, password);
  const b = await signIn(customer, email, password);
  const sessions: any[] = await customer.api.listSessions({ headers: a.headers });
  assert.equal(sessions.length, 2);
  const bToken = (await customer.api.getSession({ headers: b.headers }))!.session.token;
  await customer.api.revokeSession({ body: { token: bToken }, headers: a.headers });
  assert.equal(await customer.api.getSession({ headers: b.headers }), null);
  assert.ok(await customer.api.getSession({ headers: a.headers }));
  await customer.api.revokeSessions({ headers: a.headers });
  assert.equal(await customer.api.getSession({ headers: a.headers }), null);
});

test("K1 customer and staff instances are separate: a customer session is not valid for staff", async () => {
  const email = `sep-${run}@example.test`, password = "correct-horse-battery-staple-sep";
  await signUpVerified(customer, email, password);
  const s = await signIn(customer, email, password);
  assert.ok(await customer.api.getSession({ headers: s.headers }));
  // Replay the same cookie values under the staff cookie names, so the test is not passing on the cookie prefix alone.
  // The instances also use different signing secrets and schemas; this shows the deployed separation, not which layer stops it.
  const replayed = new Headers({ cookie: s.headers.get("cookie")!.replaceAll("spike-customer.", "spike-staff.") });
  assert.match(replayed.get("cookie")!, /spike-staff\.session_token=/);
  assert.equal(await staff.api.getSession({ headers: replayed }), null);
});

test("K15a export: identity data is in our own PostgreSQL tables (hash format and TOTP secret storage recorded, values not printed)", async () => {
  const c = new pg.Client({ connectionString: serverUrl("ba_test") }); await c.connect();
  try {
    const acc = (await c.query(`select password from ba_customer.account where password is not null limit 1`)).rows[0].password as string;
    const tf = (await c.query(`select secret from ba_customer."twoFactor" limit 1`)).rows[0].secret as string;
    const hashFormat = acc.includes(":") ? `salt:hash (${acc.split(":")[0].length / 2}-byte salt)` : "other";
    const totpLooksPlainBase32 = /^[A-Z2-7]+=*$/.test(tf);
    console.log(`K15a Better Auth password storage: ${hashFormat}; TOTP secret stored ${totpLooksPlainBase32 ? "as plain base32" : "encrypted/encoded"}`);
    assert.ok(acc.length > 20);
  } finally {
    await c.end();
  }
});

test("K18 no outbound connection leaves the loopback interface (telemetry disabled)", () => {
  const external = destinations.filter((d) => !/^(127\.0\.0\.1|localhost|::1)/.test(d));
  console.log(`connections: ${[...new Set(destinations)].join(", ")}`);
  assert.deepEqual(external, []);
});
