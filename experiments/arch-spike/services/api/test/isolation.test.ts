// IP-3 tenant isolation (T4, PILOT-SLICE criterion 15). Written before the implementation.
// Two layers are tested: the HTTP layer (business comes from the server-side session and membership, never from client
// values; anything the caller may not see is "not found", identical to a record that does not exist) and the database
// layer (row-level security under a restricted login role, fail closed when no business is set).
// Scratch database on the queue server (port 5433, synthetic data only). Run: node --env-file=../../.env --test test/isolation.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { connect, type AddressInfo } from "node:net";
import type { Server } from "node:http";
import pg from "pg";
import { createApiRole, dropApiRoles, migrate, recreateIsolationDatabase } from "../src/db.ts";
import { createSession } from "../src/session.ts";
import { createApiServer } from "../src/server.ts";

let admin: pg.Client, apiPool: pg.Pool, api: pg.Client, server: Server, base = "";
let apiRole = "", apiUrlString = "";
const A = randomUUID(), B = randomUUID();
const users: Record<string, string> = {};
const tokens: Record<string, string> = {};
const orders: Record<string, string[]> = { [A]: [], [B]: [] };

before(async () => {
  const url = await recreateIsolationDatabase("iso_test");
  admin = new pg.Client({ connectionString: url });
  await admin.connect();
  await migrate(admin);
  const role = await createApiRole(admin, "iso_test");
  apiRole = role.user;
  const apiUrl = new URL(url); apiUrl.username = role.user; apiUrl.password = role.password;
  // One connection only: every request reuses it, so a business setting leaking between requests would show up.
  apiUrlString = apiUrl.toString();
  apiPool = new pg.Pool({ connectionString: apiUrl.toString(), max: 1 });
  api = new pg.Client({ connectionString: apiUrl.toString() });
  await api.connect();

  await admin.query(`insert into business (id, name) values ($1, 'A'), ($2, 'B')`, [A, B]);
  for (const name of ["ua", "ub", "uab", "none"]) {
    users[name] = randomUUID();
    await admin.query(`insert into app_user (id) values ($1)`, [users[name]]);
  }
  await admin.query(`insert into membership (user_id, business_id) values ($1, $3), ($2, $4), ($5, $3), ($5, $4)`,
    [users.ua, users.ub, A, B, users.uab]);
  for (const [biz, n] of [[A, 3], [B, 4]] as const) {
    for (let i = 0; i < n; i++) {
      const id = randomUUID();
      orders[biz].push(id);
      await admin.query(`insert into business_order (business_id, id, order_number, total, currency) values ($1, $2, $3, '100.10', 'TRY')`,
        [biz, id, `${biz === A ? "A" : "B"}-${i}`]);
    }
  }
  for (const name of Object.keys(users)) tokens[name] = await createSession(admin, users[name], 3_600_000);

  server = createApiServer(apiPool);
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>((r) => server?.close(() => r()));
  await apiPool?.end(); await api?.end();
  if (admin) await dropApiRoles(admin);
  await admin?.end();
});

async function get(path: string, token?: string, headers: Record<string, string> = {}) {
  const res = await fetch(base + path, { headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers } });
  return { status: res.status, body: await res.text() };
}
const ids = (body: string) => (JSON.parse(body).orders as Array<{ id: string }>).map((o) => o.id).sort();

test("a member sees only its own business's orders", async () => {
  const r = await get(`/o/${A}/orders`, tokens.ua);
  assert.equal(r.status, 200);
  assert.deepEqual(ids(r.body), [...orders[A]].sort());
  const r2 = await get(`/o/${B}/orders`, tokens.ub);
  assert.deepEqual(ids(r2.body), [...orders[B]].sort());
});

test("another business is 'not found', byte-identical to a business that does not exist", async () => {
  const other = await get(`/o/${B}/orders`, tokens.ua);
  const missing = await get(`/o/${randomUUID()}/orders`, tokens.ua);
  assert.equal(other.status, 404);
  assert.deepEqual(other, missing);
  assert.ok(!other.body.includes(B));
});

test("another business's order id under one's own business is 'not found', identical to a missing id", async () => {
  const other = await get(`/o/${A}/orders/${orders[B][0]}`, tokens.ua);
  const missing = await get(`/o/${A}/orders/${randomUUID()}`, tokens.ua);
  assert.equal(other.status, 404);
  assert.deepEqual(other, missing);
  const own = await get(`/o/${A}/orders/${orders[A][0]}`, tokens.ua);
  assert.equal(own.status, 200);
  assert.equal(JSON.parse(own.body).order.id, orders[A][0]);
  // Same record through the other business path, even for a member of both: not found (path and record must match).
  const cross = await get(`/o/${A}/orders/${orders[B][0]}`, tokens.uab);
  assert.equal(cross.status, 404);
});

test("client-supplied business hints are ignored (query, headers, cookies)", async () => {
  const r = await get(`/o/${A}/orders?business_id=${B}&tenant=${B}`, tokens.ua,
    { "x-business-id": B, "x-tenant-id": B, cookie: `business_id=${B}` });
  assert.equal(r.status, 200);
  assert.deepEqual(ids(r.body), [...orders[A]].sort());
});

test("missing, unknown, expired and revoked sessions get the same 401 and no data", async () => {
  const expired = await createSession(admin, users.ua, -1000);
  const revoked = await createSession(admin, users.ua, 3_600_000);
  await admin.query(`update session set revoked_at = now() where token_sha256 = encode(sha256(convert_to($1, 'UTF8')), 'hex')`, [revoked]);
  const results = await Promise.all([
    get(`/o/${A}/orders`), get(`/o/${A}/orders`, "not-a-token"), get(`/o/${A}/orders`, expired), get(`/o/${A}/orders`, revoked),
  ]);
  for (const r of results) assert.deepEqual(r, results[0]);
  assert.equal(results[0].status, 401);
  assert.ok(!results[0].body.includes("100.10"));
});

test("a user with a session but no membership gets 'not found' for every business", async () => {
  const r = await get(`/o/${A}/orders`, tokens.none);
  assert.deepEqual(r, await get(`/o/${randomUUID()}/orders`, tokens.none));
  assert.equal(r.status, 404);
});

test("removing a membership takes effect on the next request (no cached access)", async () => {
  const user = randomUUID();
  await admin.query(`insert into app_user (id) values ($1)`, [user]);
  await admin.query(`insert into membership (user_id, business_id) values ($1, $2)`, [user, A]);
  const token = await createSession(admin, user, 3_600_000);
  assert.equal((await get(`/o/${A}/orders`, token)).status, 200);
  await admin.query(`delete from membership where user_id = $1`, [user]);
  assert.equal((await get(`/o/${A}/orders`, token)).status, 404);
});

test("malformed path values are 'not found' without database error details", async () => {
  for (const bad of [`x'--`, `..%2F..%2Fetc`, `${A}%00`, encodeURIComponent("ş' or '1'='1"), "", A.toUpperCase() + "0"]) {
    for (const path of [`/o/${bad}/orders`, `/o/${A}/orders/${bad}`]) {
      const r = await get(path, tokens.ua);
      assert.ok(r.status === 404, `${path} → ${r.status}`);
      assert.ok(!/syntax|postgres|relation|uuid|error:/i.test(r.body), `${path} leaked: ${r.body}`);
    }
  }
});

test("interleaved requests of two businesses on one pooled connection never see each other's rows", async () => {
  const calls = Array.from({ length: 60 }, (_, i) => (i % 2 === 0 ? ["ua", A] : ["ub", B]) as const);
  const results = await Promise.all(calls.map(([u, biz]) => get(`/o/${biz}/orders`, tokens[u]).then((r) => ({ biz, r }))));
  for (const { biz, r } of results) assert.deepEqual(ids(r.body), [...orders[biz]].sort());
});

test("database layer: reading tenant data without a business fails instead of returning nothing; with one, only that business", async () => {
  await assert.rejects(api.query(`select count(*)::int n from business_order`), /no business set/);
  await api.query("begin");
  await api.query(`select set_config('app.business_id', $1, true)`, [A]);
  // A query that forgets the business filter still returns only business A.
  const all = (await api.query(`select business_id from business_order`)).rows;
  assert.equal(all.length, orders[A].length);
  assert.ok(all.every((x) => x.business_id === A));
  assert.equal((await api.query(`select count(*)::int n from business_order where business_id = $1`, [B])).rows[0].n, 0);
  await api.query("commit");
  // The setting was transaction-local: after commit the connection is back to no business, which is an error again.
  await assert.rejects(api.query(`select count(*)::int n from business_order`), /no business set/);
});

test("database layer: the API role cannot write orders, disable row security or read sessions' token hashes", async () => {
  await assert.rejects(api.query(`alter table business_order disable row level security`));
  await assert.rejects(api.query(`insert into business_order (business_id, id, order_number, total, currency) values ($1, $2, 'x', 1, 'TRY')`, [A, randomUUID()]));
  await assert.rejects(api.query(`select token_sha256 from session`));
  const role = (await api.query(`select rolsuper, rolbypassrls from pg_roles where rolname = current_user`)).rows[0];
  assert.deepEqual(role, { rolsuper: false, rolbypassrls: false });
  assert.equal((await api.query(`select current_user u`)).rows[0].u, apiRole);
  // The session lookup takes a token hash, never the raw token.
  await assert.rejects(api.query(`select resolve_session($1)`, ["raw-token-not-a-hash"]), /token hash/);
});

test("a business set at session level on a pooled connection does not leak into later requests", async () => {
  // Simulates a bug that sets the business without the transaction-local flag on the API's only pooled connection.
  // The HTTP request below would pass even without the reset (its transaction-local setting wins); the c2 check after
  // it is the one that proves the per-request reset.
  const c = await apiPool.connect();
  await c.query(`select set_config('app.business_id', $1, false)`, [B]);
  c.release();
  const r = await get(`/o/${A}/orders`, tokens.ua);
  assert.deepEqual(ids(r.body), [...orders[A]].sort());
  const c2 = await apiPool.connect();
  try {
    await assert.rejects(c2.query(`select count(*) from business_order`), /no business set/);
  } finally {
    c2.release();
  }
});

test("only the exact GET paths answer; other methods, encodings and malformed targets are 'not found'", async () => {
  const notFound = await get(`/o/${randomUUID()}/orders`, tokens.ua);
  // Trailing slash, percent-encoded business id, percent-encoded order id: one canonical URL per resource.
  const pct = (id: string) => id.replace(/[0-9a-f]/, (c) => "%" + c.charCodeAt(0).toString(16));
  for (const path of [`/o/${A}/orders/`, `/o/${pct(A)}/orders`, `/o/${A}/orders/${pct(orders[A][0])}`]) {
    assert.deepEqual(await get(path, tokens.ua), notFound, path);
  }
  const post = await fetch(`${base}/o/${A}/orders`, { method: "POST", headers: { authorization: `Bearer ${tokens.ua}` } });
  assert.equal(post.status, 404);
  // A raw request target that is not a valid URL path must not become a 500.
  const raw = await new Promise<string>((resolve, reject) => {
    const sock = connect(Number(new URL(base).port), "127.0.0.1", () => {
      sock.write([`GET http://[/o/${A}/orders HTTP/1.1`, "Host: x", `Authorization: Bearer ${tokens.ua}`, "Connection: close", "", ""].join("\r\n"));
    });
    let buf = ""; sock.on("data", (d) => (buf += d)); sock.on("end", () => resolve(buf)); sock.on("error", reject);
  });
  assert.match(raw, /^HTTP\/1\.1 (404|400)/);
  assert.ok(!/internal/.test(raw));
});

async function rawStatus(target: string, token: string): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const sock = connect(Number(new URL(base).port), "127.0.0.1", () => {
      sock.write([`GET ${target} HTTP/1.1`, "Host: x", `Authorization: Bearer ${token}`, "Connection: close", "", ""].join("\r\n"));
    });
    let buf = ""; sock.on("data", (d) => (buf += d)); sock.on("end", () => resolve(buf.split("\r\n")[0])); sock.on("error", reject);
  });
}

test("request targets that only normalise to a valid path are 'not found' (sent raw, not normalised by the client)", async () => {
  assert.equal(await rawStatus(`/o/${A}/orders`, tokens.ua), "HTTP/1.1 200 OK");
  for (const target of [`//evil/o/${A}/orders`, `/x/../o/${A}/orders`, `/x/%2e%2e/o/${A}/orders`, `/o/${A}/./orders`,
                        `http://other.example/o/${A}/orders`, `/o/${A}/orders/`, `/o/${A}//orders`]) {
    assert.equal(await rawStatus(target, tokens.ua), "HTTP/1.1 404 Not Found", target);
  }
  // The query string is still allowed and ignored.
  assert.equal(await rawStatus(`/o/${A}/orders?business_id=${B}`, tokens.ua), "HTTP/1.1 200 OK");
});

test("401 responses carry a Bearer challenge; a request without a token does not take a database connection", async () => {
  const res = await fetch(`${base}/o/${A}/orders`);
  assert.equal(res.status, 401);
  assert.equal(res.headers.get("www-authenticate"), "Bearer");
  // Hold the only pooled connection: tokenless requests must still answer 401 immediately.
  const held = await apiPool.connect();
  try {
    const t = Date.now();
    const r = await Promise.race([fetch(`${base}/o/${A}/orders`).then((x) => x.status), new Promise((r) => setTimeout(() => r("timeout"), 2000))]);
    assert.equal(r, 401);
    assert.ok(Date.now() - t < 2000);
  } finally {
    held.release();
  }
});

// --- Focused scenarios added after the second review (6 December 2026) ---

test("a member of two businesses reaches each of them separately, each with only its own orders", async () => {
  const a = await get(`/o/${A}/orders`, tokens.uab);
  const b = await get(`/o/${B}/orders`, tokens.uab);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.deepEqual(ids(a.body), [...orders[A]].sort());
  assert.deepEqual(ids(b.body), [...orders[B]].sort());
});

test("the same order id in two businesses: each business scope returns its own record, never the other", async () => {
  const C = randomUUID(), D = randomUUID(), shared = randomUUID();
  const both = randomUUID(), onlyC = randomUUID();
  await admin.query(`insert into business (id, name) values ($1, 'C'), ($2, 'D')`, [C, D]);
  await admin.query(`insert into app_user (id) values ($1), ($2)`, [both, onlyC]);
  await admin.query(`insert into membership (user_id, business_id) values ($1, $3), ($1, $4), ($2, $3)`, [both, onlyC, C, D]);
  await admin.query(`insert into business_order (business_id, id, order_number, total, currency)
                     values ($1, $3, 'C-shared', '10', 'TRY'), ($2, $3, 'D-shared', '20', 'EUR')`, [C, D, shared]);
  const tBoth = await createSession(admin, both, 3_600_000), tC = await createSession(admin, onlyC, 3_600_000);
  const order = async (biz: string, token: string) => get(`/o/${biz}/orders/${shared}`, token);
  assert.deepEqual(JSON.parse((await order(C, tBoth)).body).order, { id: shared, order_number: "C-shared", total: "10", currency: "TRY" });
  assert.deepEqual(JSON.parse((await order(D, tBoth)).body).order, { id: shared, order_number: "D-shared", total: "20", currency: "EUR" });
  assert.equal(JSON.parse((await order(C, tC)).body).order.order_number, "C-shared");
  // A member of C only: the same id under D is "not found", identical to an id that exists nowhere.
  assert.deepEqual(await order(D, tC), await get(`/o/${D}/orders/${randomUUID()}`, tC));
  assert.equal((await order(D, tC)).status, 404);
});

// What this catches: state shared between concurrent requests in the application (or a missing business filter and
// RLS), with several connections in use. It does not detect a session-level setting, because every request sets its own
// business before reading; that case is the "session level" test above.
test("several pooled connections serving interleaved requests of different businesses never mix rows", async () => {
  const pool = new pg.Pool({ connectionString: apiUrlString, max: 4 });
  const srv = createApiServer(pool);
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", () => r()));
  const url = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
  try {
    const plan = Array.from({ length: 200 }, (_, i) => (
      [["ua", A], ["ub", B], ["uab", A], ["uab", B]] as const)[i % 4]);
    const results = await Promise.all(plan.map(async ([u, biz]) => {
      const res = await fetch(`${url}/o/${biz}/orders`, { headers: { authorization: `Bearer ${tokens[u]}` } });
      return { biz, status: res.status, body: await res.text() };
    }));
    for (const r of results) {
      assert.equal(r.status, 200);
      assert.deepEqual(ids(r.body), [...orders[r.biz]].sort());
    }
    assert.ok(pool.totalCount > 1, `expected several connections, pool used ${pool.totalCount}`);
  } finally {
    await new Promise<void>((r) => srv.close(() => r()));
    await pool.end();
  }
});

test("an error after the business was set: rollback leaves no business, the failed request's connection is discarded, later requests are correct", async () => {
  // Database layer (PostgreSQL behaviour the design relies on): a rollback removes the business set in the transaction.
  await api.query("begin");
  try {
    await api.query(`select set_config('app.business_id', $1, true)`, [A]);
    await assert.rejects(api.query(`select 1 / 0`));
  } finally {
    await api.query("rollback");
  }
  await assert.rejects(api.query(`select count(*) from business_order`), /no business set/);
  // HTTP layer: a request fails after setting business A (read privilege removed for a moment). Its connection is
  // destroyed rather than returned to the one-connection pool, and the next requests (B, then A) see only their own rows.
  const pidBefore = await (async () => { const c = await apiPool.connect(); try { return (await c.query(`select pg_backend_pid() p`)).rows[0].p; } finally { c.release(); } })();
  await admin.query(`revoke select on business_order from ${apiRole}`);
  try {
    const failed = await get(`/o/${A}/orders`, tokens.ua);
    assert.equal(failed.status, 500);
    assert.deepEqual(JSON.parse(failed.body), { error: "internal" });
  } finally {
    await admin.query(`grant select on business_order to ${apiRole}`);
  }
  const pidAfter = await (async () => { const c = await apiPool.connect(); try { return (await c.query(`select pg_backend_pid() p`)).rows[0].p; } finally { c.release(); } })();
  assert.notEqual(pidAfter, pidBefore, "the connection that saw the error must not be reused");
  const next = await get(`/o/${B}/orders`, tokens.ub);
  assert.equal(next.status, 200);
  assert.deepEqual(ids(next.body), [...orders[B]].sort());
  const again = await get(`/o/${A}/orders`, tokens.ua);
  assert.deepEqual(ids(again.body), [...orders[A]].sort());
});
