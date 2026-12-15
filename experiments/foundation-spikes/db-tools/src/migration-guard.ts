// Experimental migration safety check for dbmate (CI gate prototype; not product code).
//
// Two layers, because neither is sufficient alone:
// 1. Static: a SQL scanner that understands comments (line and nested block), string literals (including E'' escapes),
//    quoted identifiers and dollar-quoted bodies, splits statements, and classifies each one. Default deny: a statement
//    that matches no known-safe form is reported as "unknown" and needs approval.
// 2. Dynamic: the pending migrations are applied to a populated shadow database; catalog and data snapshots taken
//    before and after show what actually changed (this catches dynamic SQL, function calls and cascades the scanner
//    cannot see, but only for the objects and rows present in the shadow database).
// Every finding kind must be covered by an approval bound to the exact file content (sha256). Approvals for
// transaction:false also need a recovery contract, and only re-runnable statements are allowed there at all.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import pg from "pg";

export type Kind = "destructive" | "security" | "data" | "dynamic" | "unknown" | "nontransactional" | "integrity";
export type Finding = { file: string; version: string; kind: Kind; rule: string; statement: string };
/** `expect` (optional, recommended): the exact dynamic-check findings the reviewer expects. When present, any other
 * dynamic finding blocks, even of an approved kind (finer than approving a whole kind). */
export type Approval = { sha256: string; kinds: Kind[]; approver: string; reason: string; recovery?: string; expect?: string[] };
export type Approvals = Record<string, Approval>;

// ---------------------------------------------------------------------------------------------------------------
// Scanner

// Two reviews showed that chasing PostgreSQL's full lexical grammar by hand always leaves another way to hide a
// statement. The scanner therefore accepts only a small lexical subset that it reads exactly as PostgreSQL does, and
// refuses (never approvable) everything else: non-ASCII or control characters, lone CR, backslashes, prefixed literals
// (E'', U&'', B'', X'', N''), adjacent literals, unusual dollar tags, and any non-standard "migrate:" marker line.
// Product recommendation: PostgreSQL's own parser (libpg_query) instead of this prototype.

const UP = /^-- migrate:up( transaction:(true|false))?$/, DOWN = /^-- migrate:down( transaction:(true|false))?$/;

export function parseDbmate(raw: string): { up: string; down: string; transaction: boolean; errors: string[] } {
  const errors: string[] = [];
  const text = raw.replace(/\r\n/g, "\n");
  if (/[^\t\n\x20-\x7E]/.test(text)) errors.push("non-ASCII or control character");
  const lines = text.split("\n");
  const ups = lines.flatMap((l, i) => (UP.test(l) ? [i] : [])), downs = lines.flatMap((l, i) => (DOWN.test(l) ? [i] : []));
  const markers = lines.filter((l) => /migrate\s*:/i.test(l)).length;
  if (ups.length !== 1 || downs.length > 1 || markers !== ups.length + downs.length || (downs.length && downs[0] < ups[0])) errors.push("non-standard migrate marker");
  if (ups.length && lines.slice(0, ups[0]).some((l) => l.trim())) errors.push("text before the migrate:up marker");
  const upAt = ups[0] ?? -1, downAt = downs[0] ?? lines.length;
  return { up: lines.slice(upAt + 1, downAt).join("\n"), down: lines.slice(downAt + 1).join("\n"),
    transaction: !lines.some((l) => UP.test(l) && l.endsWith("transaction:false")), errors };
}

/** Returns normalised statements (comments removed, literals replaced by '?', unquoted text upper-cased, quoted
 * identifiers lower-cased in double quotes, dollar bodies replaced by $BODY$), the raw bodies and lexical errors. */
export function scanSql(sql: string): { statements: string[]; bodies: string[]; errors: string[] } {
  const statements: string[] = [], bodies: string[] = [], errors: string[] = [];
  let out = "", i = 0;
  const push = () => { const s = normalise(out); if (s) statements.push(s); out = ""; };
  while (i < sql.length) {
    const c = sql[i], n = sql[i + 1];
    if (c === "-" && n === "-") { while (i < sql.length && sql[i] !== "\n") i++; out += " "; continue; }
    if (c === "/" && n === "*") {
      let depth = 1; i += 2;
      while (i < sql.length && depth > 0) {
        if (sql[i] === "/" && sql[i + 1] === "*") { depth++; i += 2; } else if (sql[i] === "*" && sql[i + 1] === "/") { depth--; i += 2; } else i++;
      }
      if (depth > 0) errors.push("unterminated block comment");
      out += " "; continue;
    }
    if (c === "'" || c === '"') {
      if (/[A-Za-z0-9_$&]$/.test(out)) errors.push("prefixed literal or identifier");
      if (c === "'" && /'\?'\s*$/.test(out)) errors.push("adjacent string literals");
      let j = i + 1, text = "", closed = false;
      while (j < sql.length) {
        if (sql[j] === c) { if (sql[j + 1] === c) { text += c; j += 2; continue; } closed = true; break; }
        text += sql[j++];
      }
      if (!closed) errors.push(c === "'" ? "unterminated string literal" : "unterminated quoted identifier");
      if (text.includes("\\")) errors.push("backslash in a literal or identifier");
      if (c === '"' && !/^[A-Za-z0-9_ ]+$/.test(text)) errors.push("unusual quoted identifier");
      out += c === "'" ? "'?'" : `"${text.toLowerCase()}"`;
      i = j + 1; continue;
    }
    if (c === "$") {
      const m = /^\$[a-z_]*\$/.exec(sql.slice(i));
      const end = m && !/[A-Za-z0-9_$]$/.test(out) ? sql.indexOf(m[0], i + m[0].length) : -1;
      if (!m || end < 0) { errors.push("unusual or unterminated dollar quote"); i++; continue; }
      bodies.push(sql.slice(i + m[0].length, end));
      out += " $BODY$ "; i = end + m[0].length; continue;
    }
    if (c === "\\") errors.push("backslash");
    if (c === ";") { push(); i++; continue; }
    out += c; i++;
  }
  push();
  return { statements, bodies, errors };
}

function normalise(s: string): string {
  return s.split(/("[^"]*")/).map((part, k) => (k % 2 ? part : part.toUpperCase())).join("").replace(/\s+/g, " ").trim();
}

// Rules on normalised statements. Order matters only for the rule name reported.
const RULES: Array<{ kind: Kind; rule: string; re: RegExp }> = [
  { kind: "destructive", rule: "drop-object", re: /^DROP (TABLE|SCHEMA|VIEW|MATERIALIZED VIEW|TYPE|DOMAIN|SEQUENCE|EXTENSION|DATABASE|FOREIGN TABLE)\b/ },
  { kind: "destructive", rule: "truncate", re: /^TRUNCATE\b/ },
  { kind: "destructive", rule: "drop-column-or-constraint", re: /^ALTER TABLE\b.*\bDROP (?!DEFAULT\b|NOT NULL\b|IDENTITY\b|EXPRESSION\b|ROW LEVEL\b)/ },
  { kind: "destructive", rule: "column-type-change", re: /^ALTER TABLE\b.*\bALTER (COLUMN )?\S+ (SET DATA )?TYPE\b/ },
  { kind: "destructive", rule: "rename", re: /^ALTER (TABLE|SCHEMA|VIEW|MATERIALIZED VIEW|TYPE|SEQUENCE)\b.*\bRENAME\b/ },
  { kind: "data", rule: "delete", re: /^DELETE\b/ },
  { kind: "data", rule: "update", re: /^UPDATE\b/ },
  { kind: "data", rule: "insert", re: /^INSERT\b/ }, // also memberships, API keys and schema_migrations are rows
  { kind: "data", rule: "upsert-update", re: /^INSERT\b.*\bON CONFLICT\b.*\bDO UPDATE\b/ },
  { kind: "data", rule: "setval", re: /\bSETVAL\s*\(/ },
  { kind: "destructive", rule: "set-unlogged", re: /^ALTER TABLE\b.*\bSET UNLOGGED\b/ },
  { kind: "security", rule: "trigger-rule-toggle", re: /\b(DISABLE|ENABLE( ALWAYS| REPLICA)?) (TRIGGER|RULE)\b/ },
  { kind: "security", rule: "role-membership", re: /^GRANT\b(?!.*\bON\b)/ },
  { kind: "security", rule: "rls-toggle", re: /\b(ENABLE|DISABLE|FORCE|NO FORCE) ROW LEVEL SECURITY\b/ },
  { kind: "security", rule: "policy", re: /^(CREATE|ALTER|DROP) POLICY\b/ },
  { kind: "security", rule: "grant-revoke", re: /^(GRANT|REVOKE)\b/ },
  { kind: "security", rule: "role", re: /^(CREATE|ALTER|DROP) (ROLE|USER|GROUP)\b/ },
  { kind: "security", rule: "security-definer", re: /\bSECURITY DEFINER\b/ },
  { kind: "security", rule: "default-privileges", re: /^ALTER DEFAULT PRIVILEGES\b/ },
  { kind: "security", rule: "owner", re: /\bOWNER TO\b/ },
  { kind: "security", rule: "set-role", re: /^(SET (SESSION |LOCAL )?ROLE|SET SESSION AUTHORIZATION|RESET ROLE)\b/ },
  { kind: "security", rule: "search-path", re: /\bSEARCH_PATH\b/ },
  { kind: "security", rule: "bypassrls", re: /\bBYPASSRLS\b/ },
  { kind: "security", rule: "sec-schema-function", re: /^(CREATE( OR REPLACE)?|ALTER|DROP) (FUNCTION|PROCEDURE) "?SEC"?\./i },
  { kind: "security", rule: "drop-routine-trigger-rule", re: /^DROP (FUNCTION|PROCEDURE|TRIGGER|RULE|EVENT TRIGGER)\b/ },
  { kind: "security", rule: "trigger-rule", re: /^CREATE( OR REPLACE)? (CONSTRAINT )?(TRIGGER|RULE|EVENT TRIGGER)\b/ },
  { kind: "security", rule: "view", re: /^CREATE( OR REPLACE)? (MATERIALIZED )?VIEW\b/ }, // views run as their owner unless security_invoker
  { kind: "security", rule: "extension", re: /^(CREATE|ALTER) EXTENSION\b/ },
  { kind: "security", rule: "copy-program", re: /^COPY\b.*\bPROGRAM\b/ },
  { kind: "dynamic", rule: "do-block", re: /^DO\b/ },
  { kind: "dynamic", rule: "call", re: /^CALL\b/ },
  { kind: "dynamic", rule: "routine-body", re: /^CREATE( OR REPLACE)? (FUNCTION|PROCEDURE)\b/ }, // what a body does later is for a reviewer
];

// The only statements that need no approval: complete, literal shapes. Anything else is "unknown" (default deny).
const ID = `(?:[A-Z_][A-Z0-9_]*|"[^"]*")`, QN = `${ID}(?:\\.${ID})?`, IDS = `\\(${ID}(?:,${ID})*\\)`;
const TYPE = `(?:UUID|TEXT|INT|INTEGER|BIGINT|SMALLINT|BOOLEAN|DATE|TIMESTAMPTZ|JSONB|BYTEA|NUMERIC(?:\\(\\d+(?:,\\d+)?\\))?|VARCHAR\\(\\d+\\))`;
const LITERAL = `(?:'\\?'|-?\\d+(?:\\.\\d+)?|TRUE|FALSE|NULL|NOW\\(\\)|GEN_RANDOM_UUID\\(\\))`;
const REF = `REFERENCES ${QN}(?:${IDS})?`;
const COLUMN = `${ID} ${TYPE}(?: ?(?:NOT NULL|NULL|PRIMARY KEY|UNIQUE|DEFAULT ${LITERAL}|${REF}))*`;
const TABLE_CONSTRAINT = `(?:CONSTRAINT ${ID} )?(?:(?:PRIMARY KEY|UNIQUE)${IDS}|FOREIGN KEY${IDS}${REF})`;
const whole = (p: string) => new RegExp(`^(?:${p})$`);
const SAFE = [
  whole(`CREATE TABLE (?:IF NOT EXISTS )?${QN}\\((?:${COLUMN}|${TABLE_CONSTRAINT})(?:,(?:${COLUMN}|${TABLE_CONSTRAINT}))*\\)`),
  whole(`CREATE (?:UNIQUE )?INDEX (?:CONCURRENTLY )?(?:IF NOT EXISTS )?(?:${ID} )?ON ${QN}${IDS}`),
  whole(`CREATE SCHEMA ${ID}`),
  whole(`ALTER TABLE ${QN} ADD (?:COLUMN )?${COLUMN}`), whole(`ALTER TABLE ${QN} ADD ${TABLE_CONSTRAINT}`),
  whole(`ALTER TABLE ${QN} ALTER (?:COLUMN )?${ID} (?:DROP DEFAULT|SET NOT NULL|DROP NOT NULL)`), // SET DEFAULT on an existing column can grant (e.g. role)
  whole(`COMMENT ON (?:TABLE|COLUMN|SCHEMA|INDEX) ${QN}(?:\\.${ID})? IS (?:'\\?'|NULL)`),
  whole(`SET (?:LOCAL )?(?:LOCK_TIMEOUT|STATEMENT_TIMEOUT) ?(?:=|TO) ?(?:'\\?'|\\d+)`),
];
const isSafe = (st: string) => { const tight = st.replace(/\s*([(),])\s*/g, "$1"); return SAFE.some((re) => re.test(tight)); };

const NONTX_ALLOWED = [/^CREATE (UNIQUE )?INDEX CONCURRENTLY IF NOT EXISTS\b/, /^DROP INDEX CONCURRENTLY IF EXISTS\b/, /^REINDEX\b.*\bCONCURRENTLY\b/];

export function classify(file: string, text: string): Finding[] {
  const version = file.split(/[\\/]/).pop()!.split("_")[0];
  const { up, transaction, errors: markerErrors } = parseDbmate(text);
  const { statements, bodies, errors } = scanSql(up);
  const findings: Finding[] = [];
  const add = (kind: Kind, rule: string, statement: string) => findings.push({ file, version, kind, rule, statement });
  if (!/^\d{14}_[a-z0-9_]+\.sql$/.test(file.split(/[\\/]/).pop()!)) add("unknown", "bad-file-name", file); // dbmate takes the leading digits as version
  for (const e of [...markerErrors, ...errors]) add("unknown", "scanner-cannot-parse", e); // never silently accepted
  for (const st of statements) {
    let matched = false;
    for (const r of RULES) if (r.re.test(st)) { add(r.kind, r.rule, st); matched = true; }
    if (!matched && !isSafe(st)) add("unknown", "not-a-known-safe-form", st);
    if (!transaction && !NONTX_ALLOWED.some((re) => re.test(st))) add("nontransactional", "statement-not-rerunnable", st);
  }
  if (!transaction) {
    add("nontransactional", "transaction-false", "-- migrate:up transaction:false");
    // dbmate sends the file as one query; PostgreSQL runs a multi-statement query as one implicit transaction block, in
    // which CONCURRENTLY is refused. One statement per non-transactional file (observed 15.12.2026 with dbmate 2.39.0).
    if (statements.length !== 1) add("nontransactional", "statement-not-rerunnable", `${statements.length} statements in a transaction:false file`);
  }
  // Function and DO bodies: dynamic SQL cannot be analysed; other dangerous statements inside run later or at once.
  for (const body of bodies) {
    const { statements: inner, errors: bodyErrors } = scanSql(body);
    for (const e of bodyErrors) add("dynamic", "body-not-readable", `${e}: ${body.trim()}`); // the reviewer must read it in full
    if (/\bEXECUTE\b/i.test(body)) add("dynamic", "execute-in-body", "$BODY$ … EXECUTE …");
    // Anywhere in the body (IF … THEN DROP …), not only at the start of a statement.
    for (const st of inner) for (const r of RULES) {
      if (r.kind !== "dynamic" && new RegExp(r.re.source.replace(/^\^/, "\\b")).test(st)) add(r.kind, `in-body:${r.rule}`, st);
    }
  }
  return findings;
}

export const sha256 = (text: string) => createHash("sha256").update(text, "utf8").digest("hex");

/** Findings not covered by a valid approval. "statement-not-rerunnable" can never be approved. */
export function uncovered(findings: Finding[], approvals: Approvals, contents: Record<string, string>): Finding[] {
  return findings.filter((f) => {
    if (["statement-not-rerunnable", "duplicate-version", "scanner-cannot-parse", "bad-file-name"].includes(f.rule)) return true; // never approvable
    const a = approvals[f.version];
    if (!a || a.sha256 !== sha256(contents[f.version] ?? "")) return true; // missing or stale (file changed after approval)
    if (!a.approver || !a.reason) return true;
    if (f.kind === "nontransactional" && !a.recovery) return true;
    return !a.kinds.includes(f.kind);
  });
}

export type Classifier = (file: string, text: string) => Finding[];
export function staticCheck(dirs: string[], approvals: Approvals, only?: Set<string>, classifier: Classifier = classify) {
  const findings: Finding[] = [], contents: Record<string, string> = {};
  for (const d of dirs) for (const f of readdirSync(d).filter((x) => x.endsWith(".sql")).sort()) {
    const version = f.split("_")[0];
    if (only && !only.has(version)) continue;
    const text = readFileSync(join(d, f), "utf8");
    if (version in contents) { findings.push({ file: f, version, kind: "unknown", rule: "duplicate-version", statement: version }); continue; }
    contents[version] = text;
    findings.push(...classifier(f, text));
  }
  return { findings, blocking: uncovered(findings, approvals, contents), contents };
}

// ---------------------------------------------------------------------------------------------------------------
// Dynamic check: catalog and data snapshots of a populated shadow database

// Every non-system schema (not only the module schemas): a change in public or a new schema is seen too.
const USER_SCHEMA = `(n.nspname not in ('pg_catalog', 'information_schema') and n.nspname not like 'pg\\_toast%' and n.nspname not like 'pg\\_temp%')`;

export async function catalogSnapshot(db: pg.ClientBase): Promise<Record<string, string>> {
  const q = async (sql: string) => (await db.query(sql.replaceAll("n.nspname = any($1)", USER_SCHEMA))).rows.map((r) => JSON.stringify(r));
  const sec = [
    ...await q(`select 'rel' k, n.nspname, c.relname, c.relkind, c.relpersistence, c.relrowsecurity, c.relforcerowsecurity, pg_get_userbyid(c.relowner) owner, c.relacl::text acl, c.reloptions::text opts, c.relreplident, c.reloftype::regtype::text oftype, c.relam, c.reltablespace
                from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = any($1) and c.relkind in ('r','v','m','p','S')`),
    ...await q(`select 'inherits' k, n.nspname, c.relname, i.inhparent::regclass::text parent, pg_get_expr(c.relpartbound, c.oid) bound from pg_inherits i join pg_class c on c.oid = i.inhrelid
                join pg_namespace n on n.oid = c.relnamespace where n.nspname = any($1)`),
    ...await q(`select 'col-acl' k, n.nspname, c.relname, a.attname, a.attacl::text from pg_attribute a join pg_class c on c.oid = a.attrelid
                join pg_namespace n on n.oid = c.relnamespace where n.nspname = any($1) and a.attacl is not null`),
    ...await q(`select 'policy' k, n.nspname, c.relname, p.polname, p.polcmd, p.polpermissive, p.polroles::regrole[]::text roles,
                pg_get_expr(p.polqual, p.polrelid) q, pg_get_expr(p.polwithcheck, p.polrelid) w
                from pg_policy p join pg_class c on c.oid = p.polrelid join pg_namespace n on n.oid = c.relnamespace where n.nspname = any($1)`),
    ...await q(`select 'func' k, p.oid::regprocedure::text f, p.prosecdef, p.proconfig::text cfg, pg_get_userbyid(p.proowner) owner, p.proacl::text acl,
                md5(case when p.prokind in ('f', 'p') then pg_get_functiondef(p.oid) else p.prosrc end) body from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = any($1)`),
    ...await q(`select 'schema' k, n.nspname, pg_get_userbyid(n.nspowner) owner, n.nspacl::text acl from pg_namespace n where n.nspname = any($1)`),
    ...await q(`select 'defacl' k, pg_get_userbyid(d.defaclrole) role, n.nspname, d.defaclobjtype, d.defaclacl::text from pg_default_acl d
                left join pg_namespace n on n.oid = d.defaclnamespace where n.nspname is null or n.nspname = any($1)`),
    ...await q(`select 'constraint' k, n.nspname, c.relname, x.conname, x.contype, pg_get_constraintdef(x.oid) def from pg_constraint x
                join pg_class c on c.oid = x.conrelid join pg_namespace n on n.oid = c.relnamespace where n.nspname = any($1)`),
    ...await q(`select 'trigger' k, n.nspname, c.relname, t.tgname, t.tgenabled, md5(pg_get_triggerdef(t.oid)) def from pg_trigger t
                join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace where n.nspname = any($1) and not t.tgisinternal`),
    ...await q(`select 'role' k, rolname, rolsuper, rolbypassrls, rolcreaterole, rolcreatedb, rolreplication, rolconnlimit, rolvaliduntil::text, rolcanlogin, rolinherit, rolconfig::text cfg, md5(coalesce(rolpassword, '')) pw from pg_authid left join (select oid o, rolconfig from pg_roles) c on c.o = oid where rolname !~ '^pg_'`),
    ...await q(`select 'database' k, pg_get_userbyid(datdba) owner, datacl::text acl, datconnlimit, datallowconn from pg_database where datname = current_database()`),
    ...await q(`select 'parameter' k, parname, paracl::text acl from pg_parameter_acl`),
    ...await q(`select 'membership' k, pg_get_userbyid(roleid) role, pg_get_userbyid(member) member, admin_option, inherit_option, set_option from pg_auth_members`),
    ...await q(`select 'rule' k, n.nspname, c.relname, r.rulename, r.ev_enabled, md5(pg_get_ruledef(r.oid)) def from pg_rewrite r
                join pg_class c on c.oid = r.ev_class join pg_namespace n on n.oid = c.relnamespace where n.nspname = any($1) and r.rulename <> '_RETURN'`),
    ...await q(`select 'view' k, n.nspname, c.relname, md5(pg_get_viewdef(c.oid)) def from pg_class c join pg_namespace n on n.oid = c.relnamespace
                where n.nspname = any($1) and c.relkind in ('v','m')`),
    ...await q(`select 'setting' k, coalesce(d.datname, '-') db, s.setrole::regrole::text role, s.setconfig::text cfg from pg_db_role_setting s
                left join pg_database d on d.oid = s.setdatabase where s.setdatabase in (0, (select oid from pg_database where datname = current_database()))`),
    ...await q(`select 'event-trigger' k, evtname, evtevent, evtenabled, evtfoid::regprocedure::text f from pg_event_trigger`),
    ...await q(`select 'index' k, n.nspname, c.relname, pg_get_indexdef(c.oid) def from pg_index x join pg_class c on c.oid = x.indexrelid
                join pg_namespace n on n.oid = c.relnamespace where n.nspname = any($1)`),
    ...await q(`select 'default' k, quote_ident(n.nspname) nspname, quote_ident(c.relname) relname, a.attname, pg_get_expr(d.adbin, d.adrelid) def from pg_attrdef d join pg_class c on c.oid = d.adrelid
                join pg_attribute a on a.attrelid = d.adrelid and a.attnum = d.adnum join pg_namespace n on n.oid = c.relnamespace where n.nspname = any($1)`),
  ].sort();
  const out: Record<string, string> = {};
  for (const line of sec) out[line] = /^\{"k":"(constraint|index|default)"/.test(line) ? "constraint" : "security";
  return out;
}

/** `cells`: one digest per column for every row, so that rows stay comparable over any set of columns. */
type TableData = { columns: string[]; types: Record<string, string>; cells: string[][]; count: number };
const multiset = (xs: string[]) => { const m = new Map<string, number>(); for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1); return m; };

export async function dataSnapshot(db: pg.ClientBase): Promise<Record<string, TableData>> {
  const tables = (await db.query(`select quote_ident(n.nspname) || '.' || quote_ident(c.relname) t from pg_class c join pg_namespace n on n.oid = c.relnamespace
                                  where ${USER_SCHEMA} and c.relkind in ('r','p') order by 1`)).rows.map((r) => r.t as string);
  const out: Record<string, TableData> = {};
  for (const t of tables) {
    const cols = (await db.query(`select attname, format_type(atttypid, atttypmod) || coalesce(' collate ' || nullif(attcollation, 0)::regcollation::text, '') || ' ' || attidentity::text || attgenerated::text || attstorage::text ty from pg_attribute where attrelid = $1::regclass and attnum > 0 and not attisdropped order by attnum`, [t])).rows;
    const types = Object.fromEntries(cols.map((c) => [c.attname, c.ty]));
    const cells = cols.length ? (await db.query({ rowMode: "array", text: `select ${cols.map((c) => `left(md5(coalesce('v' || ${pg.escapeIdentifier(c.attname)}::text, 'null')), 16)`).join(", ")} from ${t}` })).rows as string[][] : [];
    out[t] = { columns: cols.map((c) => c.attname), types, cells, count: cells.length };
  }
  for (const sq of (await db.query(`select schemaname || '.' || sequencename s, coalesce(last_value, 0)::text v from pg_sequences`)).rows)
    out[`sequence:${sq.s}`] = { columns: ["value"], types: { value: "sequence" }, cells: [[sq.v]], count: 1 };
  return out;
}

export type DynamicFinding = { kind: Kind; detail: string };

export function diffSnapshots(secBefore: Record<string, string>, secAfter: Record<string, string>,
  dataBefore: Record<string, TableData>, dataAfter: Record<string, TableData>): DynamicFinding[] {
  const out: DynamicFinding[] = [];
  // Security objects: any addition or removal needs a security review (a new table must also pass the isolation lint).
  // Constraints: a removal weakens integrity (destructive); an addition does not need approval.
  const removed = Object.keys(secBefore).filter((k) => !(k in secAfter));
  const added = Object.keys(secAfter).filter((k) => !(k in secBefore));
  // The detail names the objects and carries a digest of the exact change, so an approval's `expect` fits one change only.
  const describe = (gone: string[], fresh: string[]) => {
    const name = (l: string) => { const [k, ...rest] = Object.values(JSON.parse(l)); return `${k} ${rest.slice(0, 2).join(".")}`; };
    const objects = [...new Set([...gone, ...fresh].map(name))].sort().join("; ");
    return `${gone.length} removed, ${fresh.length} added [${sha256(JSON.stringify([gone.sort(), fresh.sort()])).slice(0, 16)}]: ${objects}`;
  };
  const of = (list: string[], snap: Record<string, string>, category: string) => list.filter((k) => snap[k] === category);
  const secGone = of(removed, secBefore, "security"), secNew = of(added, secAfter, "security");
  if (secGone.length || secNew.length) out.push({ kind: "security", detail: `security catalog changed: ${describe(secGone, secNew)}` });
  const conGone = of(removed, secBefore, "constraint");
  if (conGone.length) out.push({ kind: "destructive", detail: `constraint, index or default removed or changed: ${describe(conGone, of(added, secAfter, "constraint"))}` });
  // A new default on a column that already existed changes what later inserts mean (e.g. a role column).
  const newDefaults = of(added, secAfter, "constraint").map((l) => JSON.parse(l)).filter((d) => d.k === "default" && dataBefore[`${d.nspname}.${d.relname}`]?.columns.includes(d.attname));
  for (const d of newDefaults) out.push({ kind: "security", detail: `default of existing column ${d.nspname}.${d.relname}.${d.attname} is now ${d.def}` });
  for (const [t, before] of Object.entries(dataBefore)) {
    const after = dataAfter[t];
    if (!after) { out.push({ kind: "destructive", detail: `table ${t} removed (${before.count} rows)` }); continue; }
    for (const c of before.columns) {
      if (!(c in after.types)) out.push({ kind: "destructive", detail: `column ${t}.${c} removed` });
      else if (after.types[c] !== before.types[c]) out.push({ kind: "destructive", detail: `column ${t}.${c} type ${before.types[c]} -> ${after.types[c]}` });
    }
    if (after.count < before.count) out.push({ kind: "destructive", detail: `${t}: row count ${before.count} -> ${after.count}` });
    const grown = after.count - before.count;
    if (grown > 0 && !(t === "public.schema_migrations" && grown === 1)) out.push({ kind: "data", detail: `${t}: ${grown} rows added` });
    // Whole rows over the columns that both states have with the same type: values moved from one row to another are seen too.
    const same = before.columns.filter((c) => after.types[c] === before.types[c]);
    const rowsOf = (d: TableData) => { const at = same.map((c) => d.columns.indexOf(c)); return multiset(d.cells.map((row) => at.map((k) => row[k]).join())); };
    const now = rowsOf(after), lost = same.length ? [...rowsOf(before)].reduce((k, [h, c]) => k + Math.max(0, c - (now.get(h) ?? 0)), 0) : 0;
    if (lost) out.push({ kind: "data", detail: `${t}: ${lost} existing rows removed or changed` });
  }
  return out;
}

/** Complete schema text from PostgreSQL's own pg_dump (tables, policies, grants, publications, enums, domains, comments …).
 * A hand-picked list of catalogs kept missing object kinds (review of 15.12.2026); pg_dump knows all of them. In this spike
 * it runs inside the PostgreSQL container, so its version always matches the server. */
export async function schemaDump(db: pg.ClientBase): Promise<string> {
  const name = (await db.query("select current_database() d")).rows[0].d as string;
  if (!/^[a-z0-9_]+$/.test(name)) throw new Error("unexpected database name");
  const text = execFileSync("docker", ["exec", process.env.SPIKE_PG_CONTAINER ?? "foundation-spikes-spike-pg-1", "pg_dump", "-U", process.env.SPIKE_PG_USER!, "--schema-only", name], { encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "pipe"] });
  return text.split("\n").filter((l) => !/^\\(un)?restrict /.test(l) && !/^--/.test(l) && l.trim()).join("\n"); // \restrict carries a random token
}
/** pg_dump prints one object per statement, each ending with ";" at the end of a line. */
export const dumpStatements = (dump: string): string[] => dump.split(/;\n/).map((s) => s.trim()).filter(Boolean);
/** Changes that the snapshots do not describe. Tables, indexes and constraints are left to the snapshots (they know whether
 * a change only adds); every other added or removed statement needs a review. */
export function diffDumps(before: string[], after: string[]): DynamicFinding[] {
  const described = /^(CREATE (UNLOGGED )?TABLE|CREATE (UNIQUE )?INDEX|ALTER TABLE ONLY \S+\s+ADD CONSTRAINT|ALTER TABLE \S+ OWNER TO|SET |SELECT pg_catalog\.set_config)/;
  const a = multiset(before), b = multiset(after), changed: string[] = [];
  for (const [s, n] of a) if ((b.get(s) ?? 0) < n) changed.push(`- ${s}`);
  for (const [s, n] of b) if ((a.get(s) ?? 0) < n) changed.push(`+ ${s}`);
  const rest = changed.filter((c) => !described.test(c.slice(2)) && !/^[+-] COMMENT ON /.test(c));
  return rest.length ? [{ kind: "security", detail: `schema text changed [${sha256(rest.sort().join("\n")).slice(0, 16)}]: ${rest.map((r) => r.replace(/\s+/g, " ").slice(0, 80)).slice(0, 5).join(" | ")}` }] : [];
}
/** Roles that matter for this database: everybody its objects, grants and policies refer to, everybody with a power over the
 * whole cluster, and (through memberships) everybody who can act as one of them or as the first superuser (oid 10), or holds a
 * predefined role. Unrelated roles of the same cluster are left out, because the cluster of the check and the one of production
 * need not have the same ones. */
const ROLES = `with recursive r(oid) as (
    select refobjid from pg_shdepend where refclassid = 'pg_authid'::regclass and (dbid = (select oid from pg_database where datname = current_database())
      or (dbid = 0 and classid = 'pg_database'::regclass and objid = (select oid from pg_database where datname = current_database())))
    union select oid from pg_roles where oid >= 16384 and (rolsuper or rolbypassrls or rolcreaterole or rolreplication)
    union select member from pg_auth_members where (roleid = 10 or pg_get_userbyid(roleid) ~ '^pg_') and member >= 16384
    union select m.member from pg_auth_members m join r on m.roleid = r.oid where r.oid >= 16384)`;
/** One value for the whole schema, the roles that matter and the database settings. Nothing else is excluded, not even dbmate's
 * table. Role passwords are not part of it (they differ between clusters); the snapshots compare them. */
export async function schemaFingerprint(db: pg.ClientBase): Promise<string> {
  const rows = async (sql: string) => (await db.query(sql)).rows.map((r) => JSON.stringify(r)).sort();
  return sha256([await schemaDump(db),
    ...await rows(`${ROLES} select rolname, rolsuper, rolbypassrls, rolcreaterole, rolcreatedb, rolreplication, rolconnlimit, rolvaliduntil::text, rolcanlogin, rolinherit, rolconfig::text from pg_roles where oid in (select oid from r) and rolname !~ '^pg_'`),
    ...await rows(`${ROLES} select pg_get_userbyid(roleid) r, pg_get_userbyid(member) m, admin_option, inherit_option, set_option from pg_auth_members where member in (select oid from r)`),
    ...await rows(`${ROLES} select parname, a.grantee::regrole::text g, a.privilege_type, a.is_grantable from pg_parameter_acl, aclexplode(paracl) a where a.grantee = 0 or a.grantee in (select oid from r)`),
    ...await rows(`select pg_get_userbyid(datdba) o, datacl::text, datconnlimit from pg_database where datname = current_database()`),
    ...await rows(`${ROLES} select s.setrole::regrole::text r, s.setconfig::text c from pg_db_role_setting s where s.setdatabase in (0, (select oid from pg_database where datname = current_database())) and (s.setrole = 0 or s.setrole in (select oid from r))`)].join("\n"));
}

/** Objects left broken by an interrupted non-transactional migration (e.g. an INVALID index after CREATE INDEX
 * CONCURRENTLY). Never approvable: the recovery contract must repair them first. */
export async function integrityCheck(db: pg.ClientBase): Promise<DynamicFinding[]> {
  const r = await db.query(`select n.nspname || '.' || c.relname i from pg_index x join pg_class c on c.oid = x.indexrelid
                            join pg_namespace n on n.oid = c.relnamespace where ${USER_SCHEMA} and not (x.indisvalid and x.indisready)`);
  return r.rows.map((x) => ({ kind: "integrity" as Kind, detail: `invalid index ${x.i}` }));
}

export const ROOT = resolve(import.meta.dirname, "..");
