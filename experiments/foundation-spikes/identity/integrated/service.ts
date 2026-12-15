// Small synthetic service for the integrated identity + authorization experiment (not product code).
// Sign-in: authorization code + PKCE with Keycloak; the ID token is verified and a server-side session is stored. Every
// request then enters a business only through sec.enter_business() (verified scope, D-034), so session revocation, account
// locks, membership removal and role changes take effect on the next request (K11).
// Request authentication modes that are compared:
//   "server-session" – opaque cookie → our session row (revoked by us, by back-channel logout or by the synchroniser);
//   "introspection"  – bearer access token, Keycloak token introspection on every request;
//   "local-jwt"      – bearer access token, signature/claims only (shown as insufficient: revocation is not seen).
// Changes to sign-in methods (remove an authenticator, link or unlink an identity) go through this service only.
import http from "node:http";
import { createHash, randomBytes } from "node:crypto";
import pg from "pg";
import { verifyJwt, pkce, b64url } from "../test/kc-lib.ts";
import { levelOf } from "./hardening.ts";
import { IdpSync, IdpUnavailable, STRONG_TYPES } from "./idp-sync.ts";

export type Mode = "server-session" | "introspection" | "local-jwt";
export type ServiceOptions = {
  port: number; kc: string; realm: string; client: { clientId: string; secret: string }; identityClient: { clientId: string; secret: string };
  apiAudience: string; authDbUrl: string; appDbUrl: string; mode: Mode; syncEveryMs?: number; linkProviders?: string[];
};

/** Authentication time of a token, or 0 when it carries none: never fall back to iat (a refreshed token has a fresh iat). */
export const authTimeOf = (claims: { auth_time?: unknown }): number => (Number.isFinite(claims.auth_time) ? Number(claims.auth_time) : 0);

// Database refusals → HTTP answers. Anything else is an internal error without details.
const REFUSALS: Record<string, { status: number; error: string }> = {
  "28000": { status: 401, error: "session_not_valid" }, "28P01": { status: 403, error: "second_factor_required" },
  "28P02": { status: 401, error: "sign_in_again" }, "28P03": { status: 401, error: "step_up_required" },
  "28P04": { status: 403, error: "waiting_period" }, "28P05": { status: 403, error: "passkey_required" }, "28P06": { status: 403, error: "reenrolment_not_completed" }, "55P03": { status: 503, error: "busy" }, "57P05": { status: 503, error: "identity_state_not_confirmed" },
  "55000": { status: 409, error: "approval_not_usable" }, "22023": { status: 409, error: "approval_parameters_differ" },
};

export async function startService(o: ServiceOptions) {
  const pool = (url: string, max: number) => new pg.Pool({ connectionString: url, max, connectionTimeoutMillis: 5000 });
  const auth = pool(o.authDbUrl, 8), app = pool(o.appDbUrl, 6);
  // Account locks have their own connections: the work under a lock needs `auth`, and waiting for a connection of the same
  // pool while holding one of them stops everything as soon as the pool is full.
  const locks = pool(o.authDbUrl, 4), personLocks = pool(o.authDbUrl, 8), runLocks = pool(o.authDbUrl, 4);
  // Pending sign-ins are bound to the browser that started them (pre-auth cookie) and expire (login CSRF defence). A
  // linking or re-authentication round trip also remembers the user it was started for.
  const pending = new Map<string, { nonce: string; verifier: string; browser: string; exp: number; user?: string }>();
  const base = `http://localhost:${o.port}`;
  const issuer = `${o.kc}/realms/${o.realm}`;
  const oidc = `${issuer}/protocol/openid-connect`;
  const sync = new IdpSync({ db: auth, locks: personLocks, runLocks, kc: o.kc, realm: o.realm, client: o.identityClient });
  const state = { mode: o.mode, introspectUrl: `${oidc}/token/introspect`, dropBackchannel: false, seenJti: new Map<string, number>(), lastLogoutToken: "" /* kept for the replay test */,
    pauseBeforeRemovalMs: 0 /* test switch: widens the gap between checking and removing */ };
  const timer = o.syncEveryMs ? setInterval(() => void sync.runOnce().catch(() => {}), o.syncEveryMs) : null;

  const json = (res: http.ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}) =>
    res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store", ...headers }).end(JSON.stringify(body));
  const cookie = (req: http.IncomingMessage, name: string) => (req.headers.cookie ?? "").split(/;\s*/).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);
  const body = (req: http.IncomingMessage) => new Promise<string>((r) => { let b = ""; req.on("data", (d) => (b += d)); req.on("end", () => r(b)); });

  const openSession = async (claims: any, ttl: string): Promise<{ sid: string; user: string }> => {
    const sid = b64url(randomBytes(32)); // new session id at every sign-in (fixation defence)
    const r = await auth.query(`select sec.open_session($1, $2, $3, $4, to_timestamp($5), $6, $7::interval) u`,
      [sid, claims.iss, claims.sub, claims.sid ?? null, authTimeOf(claims), levelOf(claims.acr), ttl]);
    return { sid, user: r.rows[0].u };
  };

  /** Returns the id of a server-side session row for this request, or throws. */
  async function requestSession(req: http.IncomingMessage): Promise<string> {
    if (state.mode === "server-session") {
      const sid = cookie(req, "sid");
      if (!sid) throw { status: 401, error: "no_session" };
      return sid; // judged inside the database function, in the same transaction as the data access
    }
    const bearer = req.headers.authorization?.replace(/^Bearer /, "");
    if (!bearer) throw { status: 401, error: "no_token" };
    let claims: any;
    try { claims = await verifyJwt(bearer, { realm: o.realm, audience: o.apiAudience }); } catch { throw { status: 401, error: "token_not_valid" }; }
    if (state.mode === "introspection") {
      let active = false;
      try {
        if (sync.partitioned) throw new Error("partitioned");
        const r = await fetch(state.introspectUrl, { method: "POST", signal: AbortSignal.timeout(2000),
          body: new URLSearchParams({ token: bearer, client_id: o.client.clientId, client_secret: o.client.secret }) });
        active = r.ok && (await r.json() as any).active === true;
      } catch { throw { status: 503, error: "identity_provider_unavailable" }; } // fail closed
      if (!active) throw { status: 401, error: "token_revoked" };
    }
    // A short-lived request session written by the sign-in component; the data role can only refer to it.
    return (await openSession(claims, "60 seconds")).sid;
  }
  const signedInUser = async (req: http.IncomingMessage, sensitive: boolean): Promise<{ sid: string; user: string; subject: string }> => {
    const sid = await requestSession(req);
    if (sensitive) await confirmLive(sid);
    const user = (await auth.query(`select sec.session_user_id($1) u`, [sid])).rows[0].u as string;
    if (sensitive) await auth.query(`select sec.require_sensitive($1)`, [sid]);
    const subject = (await auth.query(`select subject from core.identity_link where user_id = $1 and issuer = $2`, [user, issuer])).rows[0].subject;
    return { sid, user, subject };
  };

  async function inTransaction<T>(fn: (c: pg.PoolClient) => Promise<T>): Promise<T> {
    const c = await app.connect();
    try { await c.query("begin"); const out = await fn(c); await c.query("commit"); return out; }
    catch (e) { await c.query("rollback").catch(() => {}); throw e; } finally { c.release(); }
  }
  const inBusiness = <T>(sid: string, business: string, fn: (c: pg.PoolClient, role: string) => Promise<T>) =>
    inTransaction(async (c) => fn(c, (await c.query(`select sec.enter_business($1, $2) r`, [sid, business])).rows[0].r));
  const byKey = <T>(req: http.IncomingMessage, fn: (c: pg.PoolClient, business: string) => Promise<T>) => {
    const [id, secret] = (req.headers["x-api-key"] as string ?? "").split(".");
    return inTransaction(async (c) => fn(c, (await c.query(`select sec.enter_business_by_key($1, $2) b`, [id ?? "", createHash("sha256").update(secret ?? "").digest("hex")])).rows[0].b));
  };
  /** Sensitive requests also ask Keycloak for the live state first: no answer, no sensitive operation. */
  async function confirmLive(sid: string): Promise<void> {
    const u = await auth.query(`select s.user_id, l.subject from sec.session s join core.identity_link l on l.user_id = s.user_id and l.issuer = $2 where s.id = $1 and s.revoked_at is null`, [sid, issuer]);
    if (u.rowCount) await sync.reconcileUser(u.rows[0].user_id, u.rows[0].subject);
  }
  /** The same for the two people of an approval, in every channel, right before it is carried out. Returns the id as the
   * database writes it. Whatever is not an approved approval of this business is refused here, never passed on. */
  async function confirmApproval(id: unknown, business: string): Promise<string> {
    const a = typeof id === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)
      ? (await auth.query(`select id, requested_by, approved_by from sec.approval where id = $1 and business_id = $2 and status = 'approved'`, [id, business])).rows[0] : null;
    if (!a) throw { status: 409, error: "approval_not_usable" };
    for (const user of [a.requested_by, a.approved_by]) {
      const l = await auth.query(`select subject from core.identity_link where user_id = $1 and issuer = $2`, [user, issuer]);
      if (!l.rowCount) throw new IdpUnavailable("a person of the approval is not known at this identity provider");
      await sync.reconcileUser(user, l.rows[0].subject);
    }
    return a.id;
  }
  /** Serialises changes of one person's sign-in methods across requests and service instances. The rights are checked again
   * under the lock: the request before may have ended this session. */
  const waiting = new Map<string, number>(); // one at work and one waiting per person, so that nobody uses up the connections of everybody
  async function withAccountLock<T>(sid: string, user: string, fn: () => Promise<T>): Promise<T> {
    if ((waiting.get(user) ?? 0) >= 2) throw { status: 503, error: "busy" };
    waiting.set(user, (waiting.get(user) ?? 0) + 1);
    try { return await lockedAccount(sid, user, fn); } finally { const n = waiting.get(user)! - 1; if (n) waiting.set(user, n); else waiting.delete(user); }
  }
  async function lockedAccount<T>(sid: string, user: string, fn: () => Promise<T>): Promise<T> {
    const c = await locks.connect();
    try {
      await c.query("begin"); await c.query("set local lock_timeout = '5s'");
      await c.query(`select pg_advisory_xact_lock(hashtextextended($1, 1))`, [user]);
      await confirmLive(sid); await auth.query(`select sec.require_sensitive($1)`, [sid]);
      const r = await fn(); await c.query("commit"); return r;
    }
    catch (e) { await c.query("rollback").catch(() => {}); throw e; } finally { c.release(); }
  }

  const redirectToSignIn = (res: http.ServerResponse, extra: Record<string, string>, user?: string) => {
    const { verifier, challenge } = pkce();
    const st = b64url(randomBytes(16)), nonce = b64url(randomBytes(16)), browser = b64url(randomBytes(16));
    for (const [k, v] of pending) if (v.exp < Date.now()) pending.delete(k);
    pending.set(st, { nonce, verifier, browser, exp: Date.now() + 10 * 60_000, user });
    const q = new URLSearchParams({ acr_values: "g2", ...extra, client_id: o.client.clientId, response_type: "code", scope: "openid", redirect_uri: `${base}/callback`,
      state: st, nonce, code_challenge: challenge, code_challenge_method: "S256" });
    res.writeHead(302, { location: `${oidc}/auth?${q}`, "set-cookie": `preauth=${browser}; HttpOnly; SameSite=Lax; Path=/callback; Max-Age=600` }).end();
  };

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url!, base);
    try {
      if (url.pathname === "/login") {
        const extra: Record<string, string> = {};
        for (const k of ["max_age", "prompt"]) { const v = url.searchParams.get(k); if (v !== null) extra[k] = v; } // nothing else may be overridden
        if (url.searchParams.get("level") === "g3") extra.acr_values = "g3";
        return redirectToSignIn(res, extra);
      }
      if (url.pathname === "/callback") {
        const st = url.searchParams.get("state") ?? "", p = pending.get(st);
        if (!p || p.exp < Date.now()) return json(res, 400, { error: "unknown_state" });
        if (cookie(req, "preauth") !== p.browser) return json(res, 400, { error: "state_not_from_this_browser" });
        pending.delete(st);
        if (url.searchParams.get("iss") !== issuer) return json(res, 400, { error: "issuer_mismatch" });
        if (url.searchParams.get("error")) return json(res, 400, { error: "sign_in_failed" });
        const t = await (await fetch(`${oidc}/token`, { method: "POST", body: new URLSearchParams({ grant_type: "authorization_code",
          code: url.searchParams.get("code") ?? "", redirect_uri: `${base}/callback`, client_id: o.client.clientId, client_secret: o.client.secret, code_verifier: p.verifier }) })).json() as any;
        const id = await verifyJwt(t.id_token, { realm: o.realm, audience: o.client.clientId, nonce: p.nonce });
        // Bring this person's state up to date before a session is opened: an unprocessed recovery or lock is applied first.
        // A full run is only needed when the lease is about to end (or at the very first sign-in).
        if (!(await sync.recentlyRun())) await sync.runFresh();
        const known = (await auth.query(`select user_id from core.identity_link where issuer = $1 and subject = $2`, [issuer, id.sub])).rows[0];
        if (known) {
          await sync.catchUp(known.user_id, id.sub);
          if (await sync.completeReenrolment(known.user_id, id.sub, id) === "password_required") return json(res, 403, { error: "password_required" });
        }
        const s = await openSession(id, "8 hours");
        await sync.passwordProven(id.sub, id);
        if (p.user && p.user !== s.user) { // a linking round trip must come back as the person who started it
          await sync.revokeSessions({ user: s.user });
          return json(res, 403, { error: "another_user_signed_in" });
        }
        res.setHeader("set-cookie", [`sid=${s.sid}; HttpOnly; SameSite=Lax; Path=/`, "preauth=; HttpOnly; Path=/callback; Max-Age=0"]);
        return json(res, 200, { signedIn: true, acr: id.acr, action: url.searchParams.get("kc_action_status") });
      }
      if (url.pathname === "/backchannel-logout" && req.method === "POST") {
        const token = new URLSearchParams(await body(req)).get("logout_token") ?? "";
        if (state.dropBackchannel || sync.partitioned) { state.lastLogoutToken = token; req.socket.destroy(); return; } // lost notification
        let c: any;
        try { c = await verifyJwt(token, { realm: o.realm, audience: o.client.clientId }); } catch { return json(res, 400, { error: "logout_token_not_valid" }); }
        if (!c.events?.["http://schemas.openid.net/event/backchannel-logout"] || c.nonce || (!c.sid && !c.sub)) return json(res, 400, { error: "not_a_logout_token" });
        // Repeats are harmless (revocation only); the jti check keeps them visible (OIDC Back-Channel Logout §2.6).
        for (const [k, exp] of state.seenJti) if (exp < Date.now()) state.seenJti.delete(k);
        const repeated = state.seenJti.has(c.jti);
        state.seenJti.set(c.jti, c.exp * 1000);
        if (c.sid) await sync.revokeSessions({ idpSid: c.sid });
        else { const u = await auth.query(`select user_id from core.identity_link where issuer = $1 and subject = $2`, [issuer, c.sub]); if (u.rowCount) await sync.revokeSessions({ user: u.rows[0].user_id }); }
        return json(res, 200, { repeated });
      }
      const m = /^\/api\/b\/([0-9a-f-]{36})\/(orders|export|setting|approvals|setting\/execute)$/.exec(url.pathname);
      if (m) {
        const sid = await requestSession(req);
        const sensitive = m[2] !== "orders" && !(m[2] === "setting" && req.method === "GET");
        if (sensitive) { await confirmLive(sid); }
        const b = req.method === "POST" ? JSON.parse(await body(req) || "{}") : {};
        if (m[2] === "export") return json(res, 200, await inBusiness(sid, m[1], async (c) => {
          await c.query(`select sec.require_sensitive($1)`, [sid]); // recent authentication, no waiting period (K10)
          return (await c.query("select count(*)::int n from ledger.business_order")).rows[0];
        }));
        if (m[2] === "approvals") return json(res, 200, await inBusiness(sid, m[1], async (c) => b.decide
          ? { status: (await c.query(`select sec.decide_approval($1, $2, $3) s`, [sid, b.decide, b.approve === true])).rows[0].s }
          : { id: (await c.query(`select sec.request_approval($1, $2, 'change_setting', $3) id`, [sid, m[1], JSON.stringify({ value: b.value })])).rows[0].id }));
        if (m[2] === "setting/execute") {
          await inBusiness(sid, m[1], (c) => c.query(`select sec.require_sensitive($1)`, [sid])); // who asks, before anything is said about the approval
          const approval = await confirmApproval(b.approval, m[1]);
          return json(res, 200, await inBusiness(sid, m[1], async (c) => {
            await c.query(`select sec.require_sensitive($1)`, [sid]);
            await c.query(`select sec.execute_change_setting($1, $2)`, [approval, JSON.stringify({ value: b.value })]);
            return { ok: true };
          }));
        }
        if (m[2] === "setting") return json(res, 200, await inBusiness(sid, m[1], async (c) => (await c.query(`select value, changes from ledger.provider_setting`)).rows[0] ?? {}));
        if (req.method === "POST") return json(res, 201, await inBusiness(sid, m[1], async (c) => {
          await c.query(`insert into ledger.business_order (business_id, id, total, currency) values ($1, gen_random_uuid(), $2, $3)`, [b.business_id ?? m[1], b.total, b.currency]);
          return { ok: true };
        }));
        return json(res, 200, await inBusiness(sid, m[1], async (c, role) => ({ role, orders: (await c.query(`select business_id, total::text, currency from ledger.business_order order by total`)).rows })));
      }
      if (url.pathname === "/api/key/orders") return json(res, 200, await byKey(req, async (c, business) => ({ business, n: (await c.query(`select count(*)::int n from ledger.business_order`)).rows[0].n })));
      if (url.pathname === "/api/key/setting/execute") { // the same operation over the API-key channel: the same approval is needed
        const b = JSON.parse(await body(req) || "{}");
        const approval = await confirmApproval(b.approval, await byKey(req, async (_, business) => business));
        return json(res, 200, await byKey(req, async (c) => { await c.query(`select sec.execute_change_setting($1, $2)`, [approval, JSON.stringify({ value: b.value })]); return { ok: true }; }));
      }
      // --- sign-in methods of the signed-in person ---
      if (url.pathname === "/me/authenticators" && req.method === "GET") {
        const me = await signedInUser(req, false);
        return json(res, 200, (await sync.credentials(me.subject)).map((c) => ({ id: c.id, type: c.type, label: c.userLabel })));
      }
      let r = /^\/me\/authenticators\/([0-9a-fA-F-]{36})\/remove$/.exec(url.pathname);
      if (r && req.method === "POST") {
        const me = await signedInUser(req, true), credentialId = r[1];
        return json(res, 200, await withAccountLock(me.sid, me.user, async () => {
          const all = await sync.credentials(me.subject), target = all.find((c) => c.id === credentialId);
          if (!target || target.type === "password") throw { status: 404, error: "not_found" };
          const level = (await auth.query(`select required_level from core.app_user where id = $1`, [me.user])).rows[0].required_level;
          // Usable strong factors that would remain: G3 accounts count passkeys only, others passkeys and TOTP.
          const accepted: readonly string[] = level === 3 ? ["webauthn-passwordless"] : STRONG_TYPES;
          if (accepted.includes(target.type) && !all.some((c) => c.id !== target.id && accepted.includes(c.type))) throw { status: 409, error: "last_strong_authenticator" };
          if (state.pauseBeforeRemovalMs) await new Promise((x) => setTimeout(x, state.pauseBeforeRemovalMs));
          const d = await sync.api(`/users/${me.subject}/credentials/${credentialId}`, { method: "DELETE" });
          if (d.status !== 204) throw { status: 503, error: "identity_provider_unavailable" };
          // Removal through the admin API writes no user event: the comparison finds it and applies the effects, now or, if
          // this process stops here, in the synchroniser's next run.
          await sync.reconcileUser(me.user, me.subject);
          return { removed: true };
        }));
      }
      r = /^\/me\/links\/([a-z0-9-]{1,40})\/(start|remove)$/.exec(url.pathname);
      if (r && o.linkProviders?.includes(r[1])) {
        const me = await signedInUser(req, true), alias = r[1];
        if (r[2] === "start") return redirectToSignIn(res, { kc_action: `idp_link:${alias}`, max_age: "300" }, me.user);
        if (req.method !== "POST") throw { status: 405, error: "method_not_allowed" };
        return json(res, 200, await withAccountLock(me.sid, me.user, async () => {
          const [creds, links] = [await sync.credentials(me.subject), await sync.links(me.subject)];
          if (!links.some((l) => l.identityProvider === alias)) throw { status: 404, error: "not_found" };
          // First-step sign-in methods that would remain (a second factor alone cannot start a sign-in here).
          if (!creds.some((c) => c.type === "password") && links.length < 2) throw { status: 409, error: "last_sign_in_method" };
          const d = await sync.api(`/users/${me.subject}/federated-identity/${alias}`, { method: "DELETE" });
          if (d.status !== 204) throw { status: 503, error: "identity_provider_unavailable" };
          await sync.reconcileUser(me.user, me.subject);
          return { removed: true };
        }));
      }
      return json(res, 404, { error: "not_found" });
    } catch (e: any) {
      if (e instanceof IdpUnavailable) return json(res, 503, { error: "identity_provider_unavailable" });
      if (/timeout exceeded when trying to connect/.test(e?.message)) return json(res, 503, { error: "busy" });
      if (e?.status) return json(res, e.status, { error: e.error });
      if (e?.code === "42501") return json(res, 403, { error: /row-level security/.test(e.message) ? "rls_violation" : "not_allowed" });
      if (e?.code && REFUSALS[e.code]) return json(res, REFUSALS[e.code].status, { error: REFUSALS[e.code].error });
      return json(res, 500, { error: "internal" });
    }
  });
  await new Promise<void>((r) => server.listen(o.port, "127.0.0.1", () => r()));
  return {
    base, sync, state,
    close: async () => { if (timer) clearInterval(timer); await new Promise<void>((r) => { server.closeAllConnections(); server.close(() => r()); }); await auth.end(); await app.end(); await locks.end(); await personLocks.end(); await runLocks.end(); },
  };
}
