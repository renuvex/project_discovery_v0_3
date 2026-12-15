// CI gate runner prototype around dbmate: static check, then each pending migration applied one at a time to a
// populated shadow database with --migration-lock always on, and a before/after snapshot diff per migration.
// Only "up" is allowed here; rollback and drop are developer commands, not CI or production steps.
import { copyFileSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import pg from "pg";
import { dbmateNative, type Env } from "./setup.ts";
import { catalogSnapshot, dataSnapshot, diffDumps, diffSnapshots, dumpStatements, integrityCheck, schemaDump, sha256, staticCheck, type Approvals, type Classifier, type DynamicFinding, type Finding } from "./migration-guard.ts";

export function buildArgs(command: string): string[] {
  if (command !== "up") throw new Error(`command not allowed in the CI gate: ${command}`);
  // The lock is not optional. The table name is fixed, so a schema named after the role cannot attract dbmate's records.
  return ["--migrations-table", "public.schema_migrations", "--migration-lock", "up"];
}

/** Settings that a role or database default could leave in every migration session (ALTER ROLE/DATABASE … SET). */
export async function migrationSessionProblem(env: Env): Promise<string | null> {
  const c = new pg.Client({ connectionString: env.owner }); await c.connect();
  try {
    const r = (await c.query(`select current_setting('standard_conforming_strings') scs, current_setting('session_replication_role') rep, current_setting('search_path') sp, current_setting('row_security') rs, current_user = session_user me`)).rows[0];
    if (r.scs !== "on") return "standard_conforming_strings is off for the migration role";
    if (r.rep !== "origin" || r.rs !== "on" || !r.me) return "session defaults of the migration role were changed";
    return r.sp === '"$user", public' ? null : "search_path of the migration role was changed";
  } finally { await c.end(); }
}

/** dbmate's record. Its table belongs to the migration role, which could put a view or an index with a function of its own in
 * the way. It is therefore read with that role's rights and never by the administrator; the answer is compared with our record. */
export async function appliedVersions(env: Env): Promise<Set<string>> {
  const db = new pg.Client({ connectionString: env.owner, options: "-c search_path=pg_catalog" }); await db.connect();
  try {
    const exists = (await db.query(`select to_regclass('public.schema_migrations') t`)).rows[0].t;
    return new Set(exists ? (await db.query(`select version::text from public.schema_migrations`)).rows.map((r) => r.version as string) : []);
  } finally { await db.end(); }
}

/** Connection of the administrator. The migration role owns the database and can set its defaults: without a fixed search_path,
 * a function of that role named like a built-in one would run with the administrator's rights. For the same reason the
 * administrator must not read objects of that role in production; the check does (dataSnapshot), so it needs a server of its own. */
export const adminClient = (url: string): pg.Client => new pg.Client({ connectionString: url, options: "-c search_path=pg_catalog" });

export type GateResult = {
  ok: boolean; stage: "static" | "apply" | "dynamic" | "done";
  staticBlocking: Finding[]; dynamic: Array<DynamicFinding & { version: string }>; dynamicBlocking: Array<DynamicFinding & { version: string }>;
  applied: string[]; exit?: number;
  checked: Record<string, string>; // file name → sha256 of the text that was really checked and applied
};

export async function guardedUp(env: Env, dirs: string[], approvals: Approvals, classifier?: Classifier, onApplied?: (file: string, admin: pg.Client) => Promise<void>): Promise<GateResult> {
  const absDirs = dirs.map((d) => resolve(import.meta.dirname, "..", d));
  const files = absDirs.flatMap((d) => readdirSync(d).filter((f) => f.endsWith(".sql")).map((f) => ({ dir: d, f, version: f.split("_")[0] })))
    .sort((a, b) => a.version.localeCompare(b.version));
  const admin = adminClient(env.admin);
  await admin.connect();
  const result: GateResult = { ok: false, stage: "static", staticBlocking: [], dynamic: [], dynamicBlocking: [], applied: [], checked: {} };
  try {
    const broken = await integrityCheck(admin);
    if (broken.length) { result.stage = "dynamic"; result.dynamicBlocking = broken.map((b) => ({ ...b, version: "-" })); return result; }
    const applied = await appliedVersions(env);
    const pending = files.filter((x) => !applied.has(x.version));
    const st = staticCheck(absDirs, approvals, new Set(pending.map((p) => p.version)), classifier);
    result.staticBlocking = st.blocking;
    if (st.blocking.length) return result;
    const work = mkdtempSync(join(tmpdir(), "guard-"));
    try {
      for (const x of files.filter((f) => applied.has(f.version))) copyFileSync(join(x.dir, x.f), join(work, x.f));
      for (const p of pending) {
        writeFileSync(join(work, p.f), st.contents[p.version]); // the checked text, not a second read of the source
        const secBefore = await catalogSnapshot(admin), dataBefore = await dataSnapshot(admin), dumpBefore = dumpStatements(await schemaDump(admin));
        const problem = await migrationSessionProblem(env);
        if (problem) { result.stage = "dynamic"; result.dynamicBlocking = [{ kind: "integrity", detail: problem, version: p.version }]; return result; }
        const run = await dbmateNative(env, buildArgs("up"), [work]).done;
        if (run.code !== 0) { result.stage = "apply"; result.exit = run.code; return result; }
        result.applied.push(p.version); result.checked[p.f] = sha256(st.contents[p.version]);
        const now = await appliedVersions(env); // a migration must not write dbmate's record itself
        for (const v of result.applied) applied.add(v);
        if (now.size !== applied.size || [...now].some((v) => !applied.has(v))) { result.stage = "dynamic"; result.dynamicBlocking = [{ kind: "integrity", detail: "the migration changed the record of applied versions", version: p.version }]; return result; }
        const secAfter = await catalogSnapshot(admin), dataAfter = await dataSnapshot(admin);
        const a = approvals[p.version];
        const approved = a && a.sha256 === sha256(st.contents[p.version]) ? new Set(a.kinds) : new Set<string>();
        const dumpAfter = dumpStatements(await schemaDump(admin));
        for (const d of [...diffSnapshots(secBefore, secAfter, dataBefore, dataAfter), ...diffDumps(dumpBefore, dumpAfter), ...await integrityCheck(admin)]) {
          const item = { ...d, version: p.version };
          result.dynamic.push(item);
          const unexpected = a?.expect !== undefined && !a.expect.includes(d.detail);
          if (d.kind === "integrity" || !approved.has(d.kind) || unexpected) result.dynamicBlocking.push(item);
        }
        if (result.dynamicBlocking.length) { result.stage = "dynamic"; return result; }
        await onApplied?.(p.f, admin);
      }
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
    result.stage = "done"; result.ok = true;
    return result;
  } finally {
    await admin.end();
  }
}
