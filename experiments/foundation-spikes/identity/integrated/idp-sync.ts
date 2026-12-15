// Keeps our account and session state in step with Keycloak (experiment, not product code).
// Back-channel logout is the fast path, but it is sent once and may be lost, late, repeated or out of order. This
// synchroniser is the reliable path. Two sources, because neither is enough alone:
// - Keycloak's event log, read from a cursor: gives the time and catches changes that were undone again in between;
// - a comparison of the live state with what we have already acted on (sec.credential_state): finds every change that has no
//   user event (administrator, our own call whose answer was lost, an event that was missed).
// A successful run renews the lease of this Keycloak instance; while it cannot be reached the lease runs out and sessions are
// refused instead of being trusted without limit. A failure that concerns one person only holds back that person.
// Every step only takes access away or repeats safely: a change counts as handled only after all of its effects.
// Work on one person is serialised across requests and service instances, so nobody acts on a state that is older than the
// recorded one. Different people are handled side by side.
// Times that are compared with Keycloak's times come from Keycloak, the lease comes from the database: the clock of this
// process is not used.
import pg from "pg";
import { PASSWORD_METHOD, PASSWORD_METHOD_SECONDS } from "./hardening.ts";

export const STRONG_TYPES = ["webauthn-passwordless", "otp"] as const; // factors that satisfy the second-factor baseline
export type Credential = { id: string; type: string; userLabel?: string; createdDate?: number };
type Known = { password_created: string | null; factors: string[]; password_unproven: boolean };
const isStrong = (c: Credential) => (STRONG_TYPES as readonly string[]).includes(c.type);

export class IdpUnavailable extends Error {}
/** An answer with an error status, as opposed to no answer at all. */
export class IdpHttpError extends IdpUnavailable {
  status: number;
  constructor(what: string, status: number) { super(`${what}: ${status}`); this.status = status; }
}
/** The event carries no credential id. It belongs to a credential created in the same request, i.e. just before it. A slower
 * request only means one notice and one session end too many; a wide window could take another credential for it. */
const SAME_REQUEST_MS = 1000;
/** A link for a new factor works this long, and a page that was opened with it at most this much longer (accessCodeLifespanLogin). */
const ENROLMENT_LINK_MS = 15 * 60_000, ENROLMENT_PAGE_MS = 31 * 60_000;
const PEOPLE_AT_ONCE = 4;

type SignIn = { amr?: unknown; identity_provider?: unknown; iat?: unknown };
/** The local password of this person was entered: see authenticationMethods() for why a provider rules it out. */
const passwordEntered = (t: SignIn): boolean => Array.isArray(t.amr) && t.amr.includes(PASSWORD_METHOD) && t.identity_provider === undefined;
/** `locks`, `runLocks`: connections for the per-person lock only, for requests and for the synchroniser's run. The work under
 * the lock uses `db`; one pool for both could run full, and busy requests must not keep the run (the lease) from working. */
export type SyncOptions = { db: pg.Pool; locks: pg.Pool; runLocks: pg.Pool; kc: string; realm: string; client: { clientId: string; secret: string } };

export class IdpSync {
  private token: { value: string; exp: number } | null = null;
  private running: Promise<void> | null = null;
  private next: Promise<void> | null = null;
  /** Test switches: the network is cut; one call fails before it is sent; one call is carried out but its answer is lost;
   * every matching call is answered with 500, or gets no answer; a run waits after it has read the events. */
  partitioned = false;
  failOnce: RegExp | null = null;
  loseAnswerOnce: RegExp | null = null;
  brokenFor: RegExp | null = null;
  silentFor: RegExp | null = null;
  pauseInRun: Promise<void> | null = null;
  /** Reason of the last failed run, or of the people held back (for operators and tests; never sent to a client). */
  lastError: string | null = null;
  readonly issuer: string;
  private o: SyncOptions;
  constructor(o: SyncOptions) {
    this.o = o;
    this.issuer = `${o.kc}/realms/${o.realm}`;
  }

  private async http(url: string, init: RequestInit): Promise<Response> {
    const name = `${init.method ?? "GET"} ${url}`;
    if (this.partitioned) throw new IdpUnavailable("partitioned");
    if (this.failOnce?.test(name)) { this.failOnce = null; throw new IdpUnavailable("injected failure"); }
    if (this.brokenFor?.test(name)) return new Response("", { status: 500 });
    if (this.silentFor?.test(name)) { await new Promise((x) => setTimeout(x, 300)); throw new IdpUnavailable("injected: no answer"); }
    let r: Response;
    try { r = await fetch(url, { ...init, signal: AbortSignal.timeout(5000) }); } catch { throw new IdpUnavailable("identity provider not reachable"); }
    if (this.loseAnswerOnce?.test(name)) { this.loseAnswerOnce = null; throw new IdpUnavailable("injected: answer lost"); }
    return r;
  }
  private async newToken(): Promise<string> {
    const r = await this.http(`${this.o.kc}/realms/${this.o.realm}/protocol/openid-connect/token`, { method: "POST", body: new URLSearchParams({ grant_type: "client_credentials", client_id: this.o.client.clientId, client_secret: this.o.client.secret }) });
    if (!r.ok) throw new IdpUnavailable(`service account token: ${r.status}`);
    const j = await r.json() as any;
    this.token = { value: j.access_token, exp: performance.now() + j.expires_in * 1000 };
    return j.access_token;
  }
  /** Keycloak's clock in ms (it sends no Date header; a fresh token carries its time, cut to the second). */
  private async idpTime(): Promise<number> {
    return Number(JSON.parse(Buffer.from((await this.newToken()).split(".")[1], "base64url").toString()).iat) * 1000;
  }
  async api(path: string, init: RequestInit = {}): Promise<Response> {
    if (!this.token || this.token.exp < performance.now() + 5000) await this.newToken();
    return this.http(`${this.o.kc}/admin/realms/${this.o.realm}${path}`, { ...init, headers: { authorization: `Bearer ${this.token!.value}`, "content-type": "application/json" } });
  }
  private async get<T>(path: string): Promise<T> {
    const r = await this.api(path);
    if (!r.ok) throw new IdpHttpError(path, r.status);
    return await r.json() as T;
  }
  credentials(subject: string) { return this.get<Credential[]>(`/users/${subject}/credentials`); }
  links(subject: string) { return this.get<Array<{ identityProvider: string; userId: string }>>(`/users/${subject}/federated-identity`); }

  /** One at a time per person, across all service instances. Never nested. In this process they queue before they take a
   * connection, so that one person never holds more than one. */
  private async withPerson<T>(user: string, fn: () => Promise<T>, locks = this.o.locks): Promise<T> {
    const before = this.queue.get(user), turn = (async () => { await before?.catch(() => {}); return this.locked(user, fn, locks); })();
    this.queue.set(user, turn);
    try { return await turn; } finally { if (this.queue.get(user) === turn) this.queue.delete(user); }
  }
  private queue = new Map<string, Promise<unknown>>();
  private async locked<T>(user: string, fn: () => Promise<T>, locks: pg.Pool): Promise<T> {
    const c = await locks.connect();
    try {
      await c.query("begin"); await c.query("set local lock_timeout = '10s'");
      await c.query(`select pg_advisory_xact_lock(hashtextextended($1, 2))`, [user]); // key 1 is the service's lock, taken before this one
      const r = await fn(); await c.query("commit"); return r;
    } catch (e) { await c.query("rollback").catch(() => {}); throw e; } finally { c.release(); }
  }

  private async userOf(subject: string): Promise<string | null> {
    return (await this.o.db.query(`select user_id from core.identity_link where issuer = $1 and subject = $2`, [this.issuer, subject])).rows[0]?.user_id ?? null;
  }
  async message(eventKey: string, user: string, kind: string): Promise<void> {
    await this.o.db.query(`insert into comm.message_request (event_key, user_id, kind) values ($1, $2, $3) on conflict (event_key) do nothing`, [eventKey, user, kind]);
  }
  /** `authBefore`: only sessions that were authenticated after this moment (Keycloak's clock) stay. */
  async revokeSessions(where: { user: string; authBefore?: number } | { idpSid: string }): Promise<void> {
    if ("idpSid" in where) await this.o.db.query(`update sec.session set revoked_at = now() where idp_sid = $1 and issuer = $2 and revoked_at is null`, [where.idpSid, this.issuer]);
    else await this.o.db.query(`update sec.session set revoked_at = now() where user_id = $1 and revoked_at is null and ($2::bigint is null or auth_time <= to_timestamp($2::bigint / 1000.0))`, [where.user, where.authBefore ?? null]);
  }
  /** Ends Keycloak's own sessions of the subject that started before `before` (so an old browser cannot sign in silently). */
  async endIdpSessions(subject: string, before: number): Promise<void> {
    for (const s of await this.get<Array<{ id: string; start: number }>>(`/users/${subject}/sessions`)) {
      if (s.start > before) continue;
      const r = await this.api(`/sessions/${s.id}`, { method: "DELETE" });
      if (!r.ok && r.status !== 404) throw new IdpHttpError("session end", r.status);
    }
  }
  /** Adds a reason; the others stay. */
  async block(user: string, reason: string): Promise<void> {
    await this.o.db.query(`insert into sec.account_state (user_id, blocks) values ($1, array[$2::text])
      on conflict (user_id) do update set blocks = array_append(sec.account_state.blocks, $2::text) where not ($2::text = any(sec.account_state.blocks))`, [user, reason]);
    await this.revokeSessions({ user });
  }
  private async unblock(user: string, reason: string): Promise<void> {
    await this.o.db.query(`update sec.account_state set blocks = array_remove(blocks, $2::text) where user_id = $1 and $2::text = any(blocks)`, [user, reason]);
  }
  private async hasBlock(user: string, reason: string): Promise<boolean> {
    return !!(await this.o.db.query(`select 1 from sec.account_state where user_id = $1 and $2::text = any(blocks)`, [user, reason])).rowCount;
  }
  /** The re-enrolment of this person at this instance: still open, or completed (then `until` still matters). */
  private async reenrolment(user: string): Promise<{ done: boolean; started: number; until: number } | null> {
    const r = (await this.o.db.query(`select reenrol_done done, extract(epoch from reenrol_started)::float8 * 1000 started, extract(epoch from reenrol_until)::float8 * 1000 until
      from sec.identity_state where issuer = $1 and user_id = $2 and reenrol_started is not null`, [this.issuer, user])).rows[0];
    return r ?? null;
  }
  private async reenrolling(user: string): Promise<boolean> { return (await this.reenrolment(user))?.done === false; }
  /** No automatic way in: a person decides. */
  private async review(user: string): Promise<void> {
    if (!(await this.hasBlock(user, "recovery_review"))) await this.message(`review:${user}:${await this.idpTime()}`, user, "recovery_review");
    await this.block(user, "recovery_review");
  }
  /** Records a credential change: sessions from before it end, and a waiting period for sensitive operations starts. The
   * first enrolment of a person who has no membership yet starts no waiting period (nothing can be taken over). */
  private async credentialChanged(user: string, time: number, endSessions: boolean): Promise<void> {
    await this.o.db.query(`insert into sec.account_state (user_id) values ($1) on conflict do nothing`, [user]);
    await this.o.db.query(`update sec.account_state a set
        credentials_changed_at = case when $3 then greatest(a.credentials_changed_at, to_timestamp($2::bigint / 1000.0)) else a.credentials_changed_at end,
        hold_until = case when exists (select 1 from core.membership m where m.user_id = $1 and m.active)
          then greatest(a.hold_until, to_timestamp($2::bigint / 1000.0) + (select hold from sec.policy)) else a.hold_until end
      where a.user_id = $1`, [user, time, endSessions]);
    if (endSessions) await this.revokeSessions({ user, authBefore: time });
  }

  // --- comparison with the live state ---------------------------------------------------------------------------------

  private async known(subject: string): Promise<Known | null> {
    return (await this.o.db.query(`select password_created, factors, password_unproven from sec.credential_state where issuer = $1 and subject = $2`, [this.issuer, subject])).rows[0] ?? null;
  }
  /** Password and strong factors: applies what differs from the state that we have acted on, then records the new state. The
   * first sight of a person applies the age of what is there: old credentials have no effect, a change shortly before counts.
   * The recorded state is read before the live one: the other way round, a newer record could be undone. */
  private async compareCredentials(user: string, subject: string): Promise<Credential[]> {
    const known = await this.known(subject), live = await this.credentials(subject);
    const created = live.find((c) => c.type === "password")?.createdDate ?? null, factors = live.filter(isStrong).map((c) => `${c.type}:${c.id}`).sort();
    // Keycloak's reset asks for an existing TOTP. Without one, a password set by a reset proves the mail box only.
    const withoutProof = (at: number) => !live.some((c) => c.type === "otp" && (!known || known.factors.includes(`otp:${c.id}`)) && (c.createdDate ?? 0) < at);
    if (!known) {
      const startsWait = async (at: number) => (await this.o.db.query(`select to_timestamp($2::bigint / 1000.0) + hold > now() and exists (select 1 from core.membership m where m.user_id = $1 and m.active) w from sec.policy`, [user, at])).rows[0].w as boolean;
      for (const c of live.filter((x) => x.createdDate && (isStrong(x) || x.type === "password"))) {
        const at = c.createdDate!, password = c.type === "password";
        await this.credentialChanged(user, at, password);
        if (!(await startsWait(at))) continue;
        if (password) await this.endIdpSessions(subject, at);
        await this.message(password ? `password:${subject}:${at}` : `added:${c.id}`, user, password ? "password_changed" : `authenticator_added:${c.type}`);
      }
      await this.o.db.query(`insert into sec.credential_state (issuer, subject, password_created, factors, password_unproven) values ($1, $2, $3, $4, $5) on conflict do nothing`, [this.issuer, subject, created, factors, created !== null && withoutProof(created)]);
      return live;
    }
    const added = live.filter((c) => isStrong(c) && !known.factors.includes(`${c.type}:${c.id}`)), gone = known.factors.filter((k) => !factors.includes(k));
    const passwordChanged = (known.password_created === null ? null : Number(known.password_created)) !== created;
    if (!added.length && !gone.length && !passwordChanged) return live;
    let unproven = known.password_unproven;
    if (passwordChanged) {
      const at = created ?? await this.idpTime() + 999;
      unproven = withoutProof(at);
      await this.credentialChanged(user, at, true);
      // During a re-enrolment, and for as long as a reset page from that time can still be open: it never asked for a factor.
      const r = await this.reenrolment(user);
      if (r && (!r.done || at <= r.until)) { unproven = true; await this.review(user); }
      await this.endIdpSessions(subject, at);
      await this.message(`password:${subject}:${at}`, user, "password_changed");
    }
    for (const c of added) {
      await this.credentialChanged(user, c.createdDate ?? await this.idpTime() + 999, false);
      await this.message(`added:${c.id}`, user, `authenticator_added:${c.type}`);
      // After a completed re-enrolment nobody needs the mail any more: this factor may come from a page opened with it.
      const r = await this.reenrolment(user);
      if (r?.done && (c.createdDate ?? 0) <= r.until) await this.review(user);
    }
    if (gone.length) {
      const at = await this.idpTime() + 999;
      await this.credentialChanged(user, at, true);
      await this.endIdpSessions(subject, at);
      for (const g of gone) await this.message(`removed:${g.slice(g.indexOf(":") + 1)}`, user, `authenticator_removed:${g.slice(0, g.indexOf(":"))}`);
    }
    // Only if nobody else has recorded a newer state in the meantime; otherwise the next comparison decides.
    await this.o.db.query(`update sec.credential_state set password_created = $3, factors = $4, password_unproven = $5
      where issuer = $1 and subject = $2 and password_created is not distinct from $6 and factors = $7`, [this.issuer, subject, created, factors, unproven, known.password_created, known.factors]);
    return live;
  }
  /** External identities: a link that we do not know is claimed (or removed again), a known one that is gone is released. */
  private async compareLinks(user: string, subject: string): Promise<void> {
    const known = (await this.o.db.query(`select provider, subject from core.external_identity where user_id = $1 and $2 = any(issuers)`, [user, this.issuer])).rows as Array<{ provider: string; subject: string }>;
    const live = await this.links(subject);
    for (const l of live) {
      if (known.some((k) => k.provider === l.identityProvider && k.subject === l.userId)) continue;
      const at = await this.idpTime() + 999, key = `${subject}:${l.identityProvider}:${l.userId}:${at}`;
      await this.credentialChanged(user, at, false);
      await this.o.db.query(`insert into core.external_identity (provider, subject, user_id, issuers) values ($1, $2, $3, array[$4::text])
        on conflict (provider, subject) do update set issuers = array_append(core.external_identity.issuers, $4::text)
        where core.external_identity.user_id = $3 and not ($4::text = any(core.external_identity.issuers))`, [l.identityProvider, l.userId, user, this.issuer]);
      const owner = (await this.o.db.query(`select user_id from core.external_identity where provider = $1 and subject = $2`, [l.identityProvider, l.userId])).rows[0]?.user_id;
      if (owner === user) { await this.message(`linked:${key}`, user, `identity_linked:${l.identityProvider}`); continue; }
      // It belongs to somebody else (Keycloak lets two people link it at the same moment): the second link goes again.
      const r = await this.api(`/users/${subject}/federated-identity/${l.identityProvider}`, { method: "DELETE" });
      if (!r.ok && r.status !== 404) throw new IdpHttpError("link removal", r.status);
      await this.revokeSessions({ user });
      await this.endIdpSessions(subject, at);
      await this.message(`refused:${key}`, user, `identity_link_refused:${l.identityProvider}`);
    }
    for (const k of known) {
      if (live.some((l) => l.identityProvider === k.provider && l.userId === k.subject)) continue;
      const at = await this.idpTime() + 999;
      await this.credentialChanged(user, at, true);
      await this.endIdpSessions(subject, at);
      await this.message(`unlinked:${subject}:${k.provider}:${k.subject}:${at}`, user, `identity_unlinked:${k.provider}`);
      await this.o.db.query(`update core.external_identity set issuers = array_remove(issuers, $3::text) where provider = $1 and subject = $2 and user_id = $4`, [k.provider, k.subject, this.issuer, user]);
      await this.o.db.query(`delete from core.external_identity where provider = $1 and subject = $2 and user_id = $3 and cardinality(issuers) = 0`, [k.provider, k.subject, user]);
    }
  }

  /** Live comparison for one person: disabled or deleted, credentials and links changed, sessions gone, no usable factor. */
  reconcileUser(user: string, subject: string, locks = this.o.locks): Promise<void> {
    // Callers that wait for the same person share the next comparison. It starts after they asked, so it is fresh for all.
    const waiting = this.comparing.get(subject);
    if (waiting && locks === this.o.locks) return waiting; // the run does not depend on the connections of the requests
    const next = this.withPerson(user, () => { this.comparing.delete(subject); return this.reconcile(user, subject); }, locks);
    this.comparing.set(subject, next);
    void next.catch(() => {}).finally(() => { if (this.comparing.get(subject) === next) this.comparing.delete(subject); }); // the lock itself failed
    return next;
  }
  private comparing = new Map<string, Promise<void>>();
  private async reconcile(user: string, subject: string): Promise<void> {
    const disabled = `idp_disabled:${this.issuer}`, noFactor = `no_strong_authenticator:${this.issuer}`, r = await this.api(`/users/${subject}`);
    if (r.status !== 200 && r.status !== 404) throw new IdpHttpError("user", r.status);
    if (r.status === 404 || (await r.json() as any).enabled !== true) {
      if (!(await this.hasBlock(user, disabled))) await this.message(`blocked:${user}:${await this.idpTime()}`, user, "account_blocked");
      await this.block(user, disabled);
    } else {
      await this.unblock(user, disabled); // enabled again at this instance; every other reason stays until it is released here
      const asked = (await this.o.db.query(`select clock_timestamp()::text t`)).rows[0].t;
      const live = new Set((await this.get<Array<{ id: string }>>(`/users/${subject}/sessions`)).map((s) => s.id));
      const ours = await this.o.db.query(`select id, idp_sid from sec.session where user_id = $1 and issuer = $2 and revoked_at is null and expires_at > now() and created_at < $3::timestamptz`, [user, this.issuer, asked]);
      for (const s of ours.rows) if (!s.idp_sid || !live.has(s.idp_sid)) await this.o.db.query(`update sec.session set revoked_at = now() where id = $1`, [s.id]);
      const credentials = await this.compareCredentials(user, subject);
      await this.compareLinks(user, subject);
      if (credentials.some(isStrong)) {
        // A factor enrolled in a re-enrolment that we started ends this reason; the sign-in still needs the old password.
        if (await this.reenrolling(user)) await this.unblock(user, noFactor);
      } else {
        // Removed outside our service (e.g. in the admin console): the account stops until a controlled recovery.
        if (!(await this.hasBlock(user, noFactor))) await this.message(`nofactor:${user}:${await this.idpTime()}`, user, "strong_authenticator_missing");
        await this.block(user, noFactor);
      }
    }
    await this.o.db.query(`update sec.identity_state set unconfirmed_since = null where issuer = $1 and user_id = $2 and unconfirmed_since is not null`, [this.issuer, user]);
  }

  /** Controlled re-enrolment of a person without a usable strong factor (removed, or not moved to a new provider). The mail
   * alone must not be enough: completeReenrolment() asks for the password from before. If the last password change proved
   * nothing but the mail box, or this instance has no recorded state to judge by, no mail is sent and the account goes to a
   * review, and so does a person with a linked provider: that account may belong to the same mail box. Only one link is alive at a time: a second one would stay usable after the first has served its purpose. */
  startReenrolment(user: string, subject: string, action: "CONFIGURE_TOTP" | "webauthn-register-passwordless", client: string, redirect: string): Promise<"started" | "review" | "already_started" | "factor_present"> {
    return this.withPerson(user, async () => {
      const live = await this.known(subject) ? await this.compareCredentials(user, subject) : await this.credentials(subject);
      const state = await this.known(subject), open = await this.reenrolment(user), now = await this.idpTime();
      if (live.some(isStrong)) {
        if (open?.done !== false) return "factor_present"; // nothing to recover here; a lost device needs an operator
        await this.review(user); return "review"; // enrolled through the mail, but never used together with the old password
      }
      if (!state || state.password_created === null || state.password_unproven || (await this.links(subject)).length) { await this.review(user); return "review"; }
      if (open?.done === false && now < open.started + ENROLMENT_LINK_MS) return "already_started";
      await this.o.db.query(`insert into sec.identity_state (issuer, user_id, reenrol_started, reenrol_until) values ($1, $2, to_timestamp($3::bigint / 1000.0), to_timestamp($4::bigint / 1000.0))
        on conflict (issuer, user_id) do update set reenrol_started = excluded.reenrol_started, reenrol_until = excluded.reenrol_until, reenrol_done = false`, [this.issuer, user, now, now + ENROLMENT_LINK_MS + ENROLMENT_PAGE_MS]);
      const r = await this.api(`/users/${subject}/execute-actions-email?client_id=${client}&redirect_uri=${encodeURIComponent(redirect)}&lifespan=${ENROLMENT_LINK_MS / 1000}`, { method: "PUT", body: JSON.stringify([action]) });
      if (r.status !== 204) throw new IdpHttpError("enrolment mail", r.status);
      await this.message(`reenrol:${user}:${now}`, user, "reenrolment_started");
      return "started";
    });
  }
  /** Called with the verified ID token of a sign-in, before a session is opened. While a re-enrolment is open, only the local
   * password from before completes it, never a provider. The database refuses a session as
   * long as it is open, so a path that forgets this call fails closed. */
  completeReenrolment(user: string, subject: string, token: SignIn): Promise<"none" | "done" | "review" | "password_required"> {
    return this.withPerson(user, async () => {
      if (!(await this.reenrolling(user))) return "none";
      const live = await this.compareCredentials(user, subject), state = await this.known(subject);
      // There was no factor at the beginning. Two now mean that somebody else has used the mail as well.
      if (live.filter(isStrong).length !== 1 || !state || state.password_unproven || (await this.links(subject)).length) { await this.review(user); return "review"; }
      if (!passwordEntered(token)) { await this.endIdpSessions(subject, await this.idpTime() + 999); return "password_required"; }
      await this.o.db.query(`update sec.identity_state set reenrol_done = true, reenrol_until = greatest(reenrol_until, to_timestamp($3::bigint / 1000.0)) where issuer = $1 and user_id = $2`, [this.issuer, user, await this.idpTime() + ENROLMENT_PAGE_MS]);
      return "done";
    });
  }
  /** A session was opened with a password and a strong factor. If that password was set before it can have been entered, it is
   * proven: whoever holds only the mail box does not have the factor. */
  async passwordProven(subject: string, token: SignIn): Promise<void> {
    if (passwordEntered(token)) await this.o.db.query(`update sec.credential_state set password_unproven = false where issuer = $1 and subject = $2 and password_unproven and password_created < $3`,
      [this.issuer, subject, (Number(token.iat) - PASSWORD_METHOD_SECONDS) * 1000]);
  }

  // --- events ------------------------------------------------------------------------------------------------------------

  /** Every event once, in the person's turn. */
  private async handle(e: any, locks = this.o.locks): Promise<void> {
    const id = `${this.issuer} ${e.id}`, { db } = this.o;
    const seen = async () => !!(await db.query(`select 1 from sec.processed_event where event_id = $1`, [id])).rowCount;
    const record = () => db.query(`insert into sec.processed_event (event_id) values ($1) on conflict do nothing`, [id]);
    if (e.error || await seen()) return;
    const user = e.userId ? await this.userOf(e.userId) : null;
    if (!user) { if (e.type === "LOGOUT" && e.sessionId) await this.revokeSessions({ idpSid: e.sessionId }); await record(); return; }
    try { await this.withPerson(user, async () => { if (await seen()) return; await this.apply(e, user); await record(); }, locks); }
    catch (x) {
      if (!(x instanceof IdpHttpError && x.status === 404)) throw x;
      await this.reconcileUser(user, e.userId, locks); await record(); // the person no longer exists there
    }
  }
  private async apply(e: any, user: string): Promise<void> {
    if (e.type === "LOGOUT") { if (e.sessionId) await this.revokeSessions({ idpSid: e.sessionId }); return; }
    const subject = e.userId as string, what = e.details?.credential_type ?? "";
    if (e.type === "UPDATE_CREDENTIAL") {
      const password = what === "password";
      if (!password && !(STRONG_TYPES as readonly string[]).includes(what)) return;
      const live = await this.compareCredentials(user, subject);
      const visible = live.some((c) => c.type === what && (c.createdDate ?? 0) >= e.time - SAME_REQUEST_MS && (password || (c.createdDate ?? 0) <= e.time));
      if (visible) return; // the comparison has done everything (it records a state only after its effects)
      // The change is in the log, but the comparison could not see it: undone again in between.
      await this.credentialChanged(user, e.time, true);
      if (password && !live.some((c) => c.type === "otp" && (c.createdDate ?? 0) < e.time)) await this.o.db.query(`update sec.credential_state set password_unproven = true where issuer = $1 and subject = $2`, [this.issuer, subject]);
      await this.endIdpSessions(subject, e.time);
      await this.message(e.id, user, password ? "password_changed" : `authenticator_added:${what}`);
    } else if (e.type === "REMOVE_CREDENTIAL") {
      await this.credentialChanged(user, e.time, true);
      await this.endIdpSessions(subject, e.time);
      await this.compareCredentials(user, subject);
    } else if (e.type === "FEDERATED_IDENTITY_LINK" || e.type === "REMOVE_FEDERATED_IDENTITY") {
      await this.credentialChanged(user, e.time, e.type === "REMOVE_FEDERATED_IDENTITY");
      await this.compareLinks(user, subject);
    }
  }

  /** Joins a run that is already under way. Enough for the timer, not for a decision about what has just happened. */
  async runOnce(): Promise<void> {
    this.running ??= this.run().then((held) => { this.lastError = held; }, (e) => { this.lastError = String(e?.message ?? e); throw e; }).finally(() => { this.running = null; });
    return this.running;
  }
  /** A run that starts after this call: everything that Keycloak had recorded before it is included. */
  async runFresh(): Promise<void> {
    this.next ??= (async () => { await this.running?.catch(() => {}); this.next = null; await this.runOnce(); })();
    return this.next;
  }
  /** Events since `from` in time order; `user`: of one person only. */
  private async events(from: number, user?: string): Promise<any[]> {
    const types = ["LOGOUT", "UPDATE_CREDENTIAL", "REMOVE_CREDENTIAL", "FEDERATED_IDENTITY_LINK", "REMOVE_FEDERATED_IDENTITY"].map((t) => `type=${t}`).join("&"), out: any[] = [];
    for (let first = 0; ; first += 100) {
      const r = await this.api(`/events?${types}&dateFrom=${Math.max(0, from)}&first=${first}&max=100${user ? `&user=${user}` : ""}`);
      if (!r.ok) throw new IdpUnavailable(`events: ${r.status}`); // without the log nobody is confirmed
      const page = await r.json() as any[];
      out.push(...page);
      if (page.length < 100) return out.sort((a, b) => a.time - b.time);
    }
  }
  private async cursor(): Promise<number> {
    return Number((await this.o.db.query(`select cursor_ms from sec.idp_sync where issuer = $1`, [this.issuer])).rows[0]?.cursor_ms ?? 0);
  }
  /** Is the lease fresh enough that a sign-in does not need a full run? */
  async recentlyRun(): Promise<boolean> {
    return !!(await this.o.db.query(`select 1 from sec.idp_sync i, sec.policy p where i.issuer = $1 and i.last_ok > now() - p.max_idp_staleness / 2`, [this.issuer])).rowCount;
  }
  /** Brings one person up to date, whatever happens to everybody else: the events that no run has handled, then the live state. */
  async catchUp(user: string, subject: string): Promise<void> {
    for (const e of await this.events(await this.cursor() - 10_000, subject)) await this.handle(e);
    await this.reconcileUser(user, subject);
  }
  /** Can this failure be the fault of one person's data? An error status can, and so can a call without an answer while the
   * identity provider answers others. Everything else stops the whole run. */
  private async concernsOnePerson(e: unknown): Promise<boolean> {
    if ((e as any)?.code === "55P03") return true; // somebody else is busy with this person
    if (e instanceof IdpHttpError) return ![401, 403, 429].includes(e.status);
    return e instanceof IdpUnavailable && await this.idpTime().then(() => true, () => false);
  }
  /** One full run: new events in time order, then the live state of everybody who could act, then the lease. Returns a
   * description of the people who could not be handled. */
  private async run(): Promise<string | null> {
    const { db } = this.o, startedIdp = await this.idpTime(), startedDb = (await db.query(`select clock_timestamp()::text t`)).rows[0].t;
    await db.query(`insert into sec.idp_sync (issuer, cursor_ms) values ($1, $2) on conflict do nothing`, [this.issuer, startedIdp - 60_000]);
    const events = await this.events(await this.cursor() - 10_000); // overlap: an event written slightly late is still seen; repeats are dropped by id
    await this.pauseInRun;
    const held = new Map<string, string>(); // people who could not be handled in this run; everybody else goes on
    const hold = async (subject: string, e: unknown) => {
      if (!(await this.concernsOnePerson(e))) throw e;
      held.set(subject, (e as Error).message);
      const user = await this.userOf(subject);
      if (user) await db.query(`insert into sec.identity_state (issuer, user_id, unconfirmed_since) values ($1, $2, now()) on conflict (issuer, user_id) do update set unconfirmed_since = coalesce(sec.identity_state.unconfirmed_since, now())`, [this.issuer, user]);
    };
    let cursorTo = startedIdp; // never past an event that is still to be done
    for (const e of events) {
      if (!held.has(e.userId)) try { await this.handle(e, this.o.runLocks); } catch (x) { await hold(e.userId, x); }
      if (held.has(e.userId)) cursorTo = Math.min(cursorTo, e.time); // keeps the order of one person's events
    }
    // Everybody who could act: signed in, owner of a personal API key, or part of an open approval.
    const people = (await db.query(`select l.user_id, l.subject from core.identity_link l where l.issuer = $1 and (
        exists (select 1 from sec.session s where s.user_id = l.user_id and s.issuer = $1 and s.revoked_at is null and s.expires_at > now())
        or exists (select 1 from sec.api_key k where k.owner_id = l.user_id and k.revoked_at is null)
        or exists (select 1 from sec.approval a where l.user_id in (a.requested_by, a.approved_by) and a.status in ('pending', 'approved') and a.expires_at > now()))`, [this.issuer])).rows;
    let next = 0;
    const worker = async () => { for (let p; (p = people[next++]);) try { await this.reconcileUser(p.user_id, p.subject, this.o.runLocks); } catch (x) { await hold(p.subject, x); } };
    const results = await Promise.allSettled(Array.from({ length: PEOPLE_AT_ONCE }, () => worker())); // all have ended before the lease is written or the run fails
    for (const x of results) if (x.status === "rejected") throw x.reason;
    await db.query(`update sec.idp_sync set cursor_ms = greatest(cursor_ms, $2::bigint), last_ok = greatest(last_ok, $3::timestamptz) where issuer = $1`, [this.issuer, cursorTo, startedDb]);
    return held.size ? `held back: ${[...held.values()].join("; ")}` : null;
  }
}
