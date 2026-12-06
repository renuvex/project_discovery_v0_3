// Minimal API for the tenant isolation spike (IP-3):
//   GET /o/{businessId}/orders          orders of the business
//   GET /o/{businessId}/orders/{orderId} one order of the business
// The business is accepted only if the server-side session's user is a member of it; the session is the only input
// about who the caller is. Client values (query string, headers, cookies) are never read for the business. Anything the
// caller may not see returns the same 404 body as something that does not exist, so existence does not leak (D-031).
// Database queries run in a transaction that sets app.business_id; row-level security is the second line of defence.
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import pg from "pg";
import { resolveUser } from "./session.ts";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
// Exact paths only (no trailing slash, no extra segments): one canonical URL per resource.
const ROUTE = /^\/o\/([^/]+)\/orders(?:\/([^/]+))?$/;

function send(res: ServerResponse, status: number, body: unknown) {
  const text = JSON.stringify(body);
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(text);
}
const notFound = (res: ServerResponse) => send(res, 404, { error: "not_found" });
const unauthenticated = (res: ServerResponse) => {
  res.setHeader("www-authenticate", "Bearer");
  send(res, 401, { error: "unauthenticated" });
};

function bearer(req: IncomingMessage): string | null {
  const h = req.headers.authorization;
  const m = typeof h === "string" ? /^Bearer ([A-Za-z0-9_-]{1,200})$/.exec(h) : null;
  return m ? m[1] : null;
}

async function handle(pool: pg.Pool, req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "GET") return notFound(res);
  // The raw request target is matched as sent: no URL normalisation ("//x/o/..", "/x/../o/..", "/o/A/./orders" and
  // absolute-form targets do not resolve to a route), and no percent-decoding. The query string is ignored.
  const target = req.url ?? "";
  const q = target.indexOf("?");
  const path = q === -1 ? target : target.slice(0, q);
  const m = ROUTE.exec(path);
  if (!m) return notFound(res);
  // Raw path segments are matched as they are (no percent-decoding): one canonical URL per resource.
  const businessId = m[1], orderId = m[2] ?? null;
  const token = bearer(req);
  if (!token) return unauthenticated(res); // decided before a database connection is taken
  const db = await pool.connect();
  let broken: Error | undefined;
  // pg-pool listens for errors only on idle clients; a connection that dies while checked out would otherwise raise an
  // uncaught exception and stop the process. Record it so the connection is destroyed on release.
  const onError = (e: Error) => { broken = e; };
  db.on("error", onError);
  try {
    // Clear any business left on this pooled connection at session level (e.g. by a bug that set it without the
    // transaction-local flag). Empty means "no business": tenant reads fail until the transaction below sets one.
    await db.query(`select set_config('app.business_id', '', false)`);
    const userId = await resolveUser(db, token);
    if (!userId) return unauthenticated(res);
    if (!UUID.test(businessId) || (orderId !== null && !UUID.test(orderId))) return notFound(res);
    await db.query("begin");
    try {
      const member = await db.query(`select 1 from membership where user_id = $1 and business_id = $2`, [userId, businessId]);
      if (!member.rowCount) { await db.query("rollback"); return notFound(res); }
      // Transaction-local: the setting ends with this transaction, so a pooled connection never carries it over.
      await db.query(`select set_config('app.business_id', $1, true)`, [businessId]);
      if (orderId === null) {
        const r = await db.query(`select id, order_number, total::text as total, currency from business_order
                                  where business_id = $1 order by order_number`, [businessId]);
        await db.query("commit");
        return send(res, 200, { orders: r.rows });
      }
      const r = await db.query(`select id, order_number, total::text as total, currency from business_order
                                where business_id = $1 and id = $2`, [businessId, orderId]);
      await db.query("commit");
      return r.rowCount ? send(res, 200, { order: r.rows[0] }) : notFound(res);
    } catch (e) {
      await db.query("rollback").catch(() => {});
      throw e;
    }
  } catch (e) {
    broken = e instanceof Error ? e : new Error("request failed");
    throw e;
  } finally {
    // A connection that saw an error is destroyed instead of going back to the pool.
    db.off("error", onError);
    db.release(broken);
  }
}

export function createApiServer(pool: pg.Pool): Server {
  // An idle pooled connection that fails must not crash the process; the pool discards it.
  pool.on("error", () => {});
  return createServer((req, res) => {
    handle(pool, req, res).catch(() => {
      // No database or stack detail reaches the client.
      if (!res.headersSent) send(res, 500, { error: "internal" });
    });
  });
}
