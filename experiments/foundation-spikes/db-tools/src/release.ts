// From "checked" to "deployed" (experiment, not product code): the deployment applies exactly the migration files that the
// check has accepted, one file per dbmate process like the check does (a session setting left by one file never reaches
// the next), and proves after every file that the database is in the state that the check saw.
// The check signs a manifest (Ed25519, Node crypto): the file hashes in order and the schema fingerprint after each file.
// The applied versions recorded by dbmate say where to continue; the schema fingerprint says whether that is true. A
// data-only migration changes no schema, so the fingerprint alone is never used as proof of application: this step keeps its
// own record of the content of every applied file, which the migration role cannot write.
// The files that production still has to run must have been checked on tables with rows; an empty table hides every loss.
// After an interrupted transaction:false file (effect there, version not recorded) the deployment refuses with "schema drift":
// undo the partial effect by hand (e.g. drop the index), then run the same release again.
import { createHash, createPublicKey, sign, verify, type KeyObject } from "node:crypto";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import pg from "pg";
import { dbmateNative, type Env } from "./setup.ts";
import { adminClient, appliedVersions, buildArgs, guardedUp, migrationSessionProblem, type GateResult } from "./guarded-migrate.ts";
import { integrityCheck, schemaFingerprint, type Approvals, type Classifier } from "./migration-guard.ts";

export type Step = { name: string; sha256: string; schemaAfter: string };
/** `steps` is the complete history, oldest first; `schemaEmpty` is the fingerprint before the first file; the files from index
 * `populatedFrom` on were each checked with rows in every table that existed before them. */
export type Manifest = { format: 3; commit: string; serverMajor: number; schemaEmpty: string; populatedFrom: number; steps: Step[] };
/** Brings the scratch database to the state of production: after the first `steps` files and after every later one, `seed` puts
 * rows into the tables that have none. So a release that stopped half-way can also continue on a production that has worked on. */
export type Populate = { steps: number; seed: (db: pg.Client, emptyTables: string[]) => Promise<void> };
export type SignedManifest = { body: string; signature: string };
const hash = (b: Buffer | string) => createHash("sha256").update(b).digest("hex");
const versionOf = (name: string) => name.split("_")[0];

/** Our record of applied contents, in a schema of its own: the migration role owns the database and therefore could drop any
 * table in "public". Created by the deployment, owned by its administrator; part of the checked schema. What is there already
 * must be ours: the migration role could have created the schema first, with a view that runs its code. */
async function ownRecord(db: pg.Client): Promise<boolean> {
  const found = (await db.query(`select n.nspowner = r.oid and (c.oid is null or (c.relkind = 'r' and c.relowner = r.oid)) ours
    from pg_namespace n join pg_roles r on r.rolname = current_user left join pg_class c on c.relnamespace = n.oid and c.relname = 'applied_file' where n.nspname = 'deployment'`)).rows[0];
  if (found && !found.ours) return false;
  if (!found) await db.query("create schema deployment");
  await db.query("create table if not exists deployment.applied_file (version text primary key, sha256 text not null, recorded_at timestamptz not null default now())");
  return true;
}
async function emptyTables(db: pg.Client): Promise<string[]> {
  const tables = (await db.query(`select quote_ident(n.nspname) || '.' || quote_ident(c.relname) t from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relkind in ('r', 'p')
    and n.nspname not in ('pg_catalog', 'information_schema', 'deployment') and n.nspname !~ '^pg_' and not (n.nspname = 'public' and c.relname = 'schema_migrations')`)).rows.map((r) => r.t as string);
  const out: string[] = [];
  for (const t of tables) if (!(await db.query(`select 1 from ${t} limit 1`)).rowCount) out.push(t);
  return out;
}

export function readFiles(dir: string): Array<{ name: string; bytes: Buffer }> {
  return readdirSync(dir).filter((f) => f.endsWith(".sql")).sort().map((name) => ({ name, bytes: readFileSync(join(dir, name)) }));
}
export function signManifest(m: Manifest, key: KeyObject): SignedManifest {
  const body = JSON.stringify(m);
  return { body, signature: sign(null, Buffer.from(body), key).toString("base64") };
}

/** The check: the whole history runs through the gate on an empty scratch database, and the manifest records the schema after
 * every file. From the files on that production does not have yet, every file meets rows in every table. */
export async function checkRelease(scratch: Env, dir: string, approvals: Approvals, commit: string, populate: Populate, classifier?: Classifier): Promise<{ manifest?: Manifest; gate: GateResult }> {
  const admin = adminClient(scratch.admin); await admin.connect();
  try {
    if ((await appliedVersions(scratch)).size) throw new Error("the scratch database is not empty");
    const files = readFiles(dir), after: Record<string, string> = {};
    if (!Number.isSafeInteger(populate.steps) || populate.steps < 0 || populate.steps > files.length) throw new Error("populate.steps");
    const serverMajor = Math.floor(Number((await admin.query("show server_version_num")).rows[0].server_version_num) / 10000);
    if (!await ownRecord(admin)) throw new Error("the scratch database is not empty");
    const schemaEmpty = await schemaFingerprint(admin);
    let step = 0;
    const gate = await guardedUp(scratch, [dir], approvals, classifier, async (f, c) => {
      after[f] = await schemaFingerprint(c);
      if (++step < populate.steps || step === files.length) return;
      await populate.seed(c, await emptyTables(c));
      const empty = await emptyTables(c);
      if (empty.length) throw new Error(`tables without rows: the new files would not be checked on data: ${empty.join(", ")}`);
      if (await schemaFingerprint(c) !== after[f]) throw new Error("the seed changed the schema");
    });
    if (!gate.ok) return { gate };
    // The hashes are those of the text that went through the gate, not of a second read.
    if (files.length !== Object.keys(gate.checked).length || files.some((f) => gate.checked[f.name] !== hash(f.bytes))) throw new Error("files changed during the check");
    return { gate, manifest: { format: 3, commit, serverMajor, schemaEmpty, populatedFrom: populate.steps, steps: files.map((f) => ({ name: f.name, sha256: gate.checked[f.name], schemaAfter: after[f.name] })) } };
  } finally { await admin.end(); }
}

export type DeployResult = { ok: boolean; reason?: string; applied: string[] };
const LOCK = 727401; // one deployment at a time; also covers the gap between the state check and dbmate's own lock
/** `hooks` let a test change files or data at the critical moments. */
export async function deploy(env: Env, dir: string, signed: SignedManifest, publicKey: KeyObject, hooks: { afterVerify?: () => void; beforeFile?: (name: string) => Promise<void> } = {}): Promise<DeployResult> {
  const applied: string[] = [], no = (reason: string): DeployResult => ({ ok: false, reason, applied });
  if (publicKey.type !== "public") publicKey = createPublicKey(publicKey);
  if (!verify(null, Buffer.from(signed.body), publicKey, Buffer.from(signed.signature, "base64"))) return no("manifest signature");
  const m = JSON.parse(signed.body) as Manifest;
  if (m.format !== 3) return no("manifest format");
  const files = readFiles(dir); // read once: these bytes are verified and these bytes are applied
  if (JSON.stringify(m.steps.map((s) => [s.name, s.sha256])) !== JSON.stringify(files.map((f) => [f.name, hash(f.bytes)]))) return no("files differ from the checked ones");
  hooks.afterVerify?.();
  const admin = adminClient(env.admin); await admin.connect();
  const work = mkdtempSync(join(tmpdir(), "release-"));
  try {
    if (!(await admin.query("select pg_try_advisory_lock($1) l", [LOCK])).rows[0].l) return no("another deployment is running");
    const major = Math.floor(Number((await admin.query("show server_version_num")).rows[0].server_version_num) / 10000);
    if (major !== m.serverMajor) return no(`server ${major}, checked with ${m.serverMajor}`);
    // Where are we? dbmate's versions must be exactly the first n of the manifest, and the schema must be the one after n.
    const done = await appliedVersions(env), known = m.steps.map((s) => versionOf(s.name)), n = done.size;
    if (n > known.length || known.slice(0, n).some((v) => !done.has(v))) return no("the recorded versions are not a beginning of the checked history");
    // A non-empty production may only receive files that were checked on rows. (Before the first file there is no table at all.)
    if (n > 0 && n < files.length && n < m.populatedFrom) return no(`files after step ${n} were not checked on populated tables (only from step ${m.populatedFrom})`);
    if (!await ownRecord(admin)) return no("the record of applied contents does not belong to the administrator");
    const contents = new Map((await admin.query("select version, sha256 from deployment.applied_file")).rows.map((r) => [r.version as string, r.sha256 as string]));
    const other = m.steps.slice(0, n).find((s) => contents.get(versionOf(s.name)) !== s.sha256);
    if (other) return no(`${other.name} was applied with another content, or its content was not recorded`);
    if (await schemaFingerprint(admin) !== (n ? m.steps[n - 1].schemaAfter : m.schemaEmpty)) return no("schema drift: the database is not in the state that was checked");
    for (let i = 0; i < n; i++) writeFileSync(join(work, files[i].name), files[i].bytes, { flag: "wx" });
    for (let i = n; i < files.length; i++) {
      if ((await integrityCheck(admin)).length) return no("invalid index left by an earlier run");
      const problem = await migrationSessionProblem(env); if (problem) return no(problem);
      await hooks.beforeFile?.(files[i].name);
      writeFileSync(join(work, files[i].name), files[i].bytes, { flag: "wx" });
      // Before the run, so that an applied file always has its record; a failed file is simply recorded again next time.
      await admin.query("insert into deployment.applied_file (version, sha256) values ($1, $2) on conflict (version) do update set sha256 = excluded.sha256, recorded_at = now()", [known[i], m.steps[i].sha256]);
      const run = await dbmateNative(env, buildArgs("up"), [work]).done;
      if (run.code !== 0) return no(`${files[i].name} failed (exit ${run.code}); earlier files stay applied, run again after the cause is fixed`);
      const recorded = await appliedVersions(env);
      if (recorded.size !== i + 1 || known.slice(0, i + 1).some((v) => !recorded.has(v))) return no(`${files[i].name}: the record of applied versions is not the expected one`);
      if (await schemaFingerprint(admin) !== m.steps[i].schemaAfter) return no(`${files[i].name}: the resulting schema differs from the checked one`);
      applied.push(files[i].name);
    }
    return { ok: true, applied };
  } finally { rmSync(work, { recursive: true, force: true }); await admin.end(); }
}
