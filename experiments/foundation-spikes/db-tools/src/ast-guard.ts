// Static migration policy on PostgreSQL's own parse tree (libpg_query through `libpg-query`, WASM), an experiment that is
// compared with the hand-written scanner in migration-guard.ts on the same examples. Not product code.
//
// What the parser settles: where statements, comments, literals and bodies begin and end, exactly as the server reads
// them. That whole class of scanner bypasses disappears. What it does not settle: names are not resolved, types,
// functions and dependencies are unknown, CASCADE effects and the result of dynamic SQL are invisible. Therefore:
// - default deny: only complete, known-safe tree shapes pass; a node or a field that this file does not know is
//   reported, so a newer grammar cannot slip through silently;
// - everything else carries a kind that needs an approval bound to the file; the shadow database and the catalog/data
//   comparison stay necessary (guarded-migrate.ts).
import { loadModule, parsePlPgSQLSync, parseSync } from "libpg-query";
import type { Finding, Kind } from "./migration-guard.ts";

await loadModule();
export const PARSER_MAJOR = 18;

type Node = Record<string, any>;
const UP = /^-- migrate:up( transaction:(true|false))?$/, DOWN = /^-- migrate:down( transaction:(true|false))?$/;

/** dbmate's own framing is still lexical (marker lines), so it stays strict: exactly one standard `up` marker first, at
 * most one `down`, the word "migrate:" nowhere else, no control characters and no lone CR. */
export function frame(raw: string): { up: string; transaction: boolean; errors: string[] } {
  const errors: string[] = [], text = raw.replace(/\r\n/g, "\n"), lines = text.split("\n");
  if (/[\x00-\x08\x0B-\x1F\x7F﻿]/.test(text)) errors.push("control character, lone CR or byte order mark");
  if (/�/.test(text)) errors.push("not valid UTF-8");
  const ups = lines.flatMap((l, i) => (UP.test(l) ? [i] : [])), downs = lines.flatMap((l, i) => (DOWN.test(l) ? [i] : []));
  if (ups.length !== 1 || downs.length > 1 || lines.filter((l) => /migrate\s*:/i.test(l)).length !== ups.length + downs.length || (downs.length && downs[0] < ups[0])) errors.push("non-standard migrate marker");
  if (ups.length && lines.slice(0, ups[0]).some((l) => l.trim())) errors.push("text before the migrate:up marker");
  return { up: lines.slice((ups[0] ?? -1) + 1, downs[0] ?? lines.length).join("\n"), transaction: !lines.some((l) => UP.test(l) && l.endsWith("transaction:false")), errors };
}

// --- helpers on the tree ------------------------------------------------------------------------------------------
const NOISE = new Set(["location", "arg_location", "name_location", "rexpr_list_start", "rexpr_list_end", "list_start", "list_end", "stmt_location", "stmt_len"]);
/** True when the node has no field outside `known` (source positions ignored). */
const only = (n: Node, known: string[]) => Object.keys(n).every((k) => NOISE.has(k) || known.includes(k));
const tag = (n: Node): string => Object.keys(n)[0];
const str = (n: Node): string | undefined => n?.String?.sval;
const names = (l: Node[] = []): string => l.map((x) => str(x) ?? "?").join(".");
const isConst = (n: Node): boolean => {
  const t = tag(n), v = n[t];
  if (t === "A_Const") return true;
  if (t === "TypeCast") return only(v, ["arg", "typeName"]) && isConst(v.arg) && knownType(v.typeName);
  if (t === "FuncCall") return only(v, ["funcname", "funcformat"]) && ["now", "pg_catalog.now", "gen_random_uuid", "pg_catalog.gen_random_uuid"].includes(names(v.funcname));
  return false;
};
const TYPES = new Set(["uuid", "text", "int2", "int4", "int8", "bool", "date", "timestamptz", "jsonb", "bytea", "numeric", "varchar", "float8"]);
const knownType = (t: Node): boolean => only(t, ["names", "typemod", "typmods"]) && (t.typmods ?? []).every((m: Node) => tag(m) === "A_Const")
  && ((n) => TYPES.has(n.length === 2 && n[0] === "pg_catalog" ? n[1] : n.length === 1 ? n[0] : ""))((t.names ?? []).map((x: Node) => str(x) ?? ""));
/** A permanent table named with its schema. Unqualified names depend on search_path; pg_* schemas and dbmate's own table are
 * never plain. */
const plainTable = (r: Node | undefined): boolean => !!r && only(r, ["schemaname", "relname", "inh", "relpersistence"]) && r.relpersistence === "p"
  && !!r.schemaname && !/^pg_/.test(r.schemaname) && r.relname !== "schema_migrations";
/** A timeout of 0 is switched off, and the server reads many spellings as 0 ('0.4ms', '0x0', '1us'): only a positive whole
 * number with a plain unit is accepted. */
const positive = (args: Node[] = []): boolean => args.length === 1 && !!args[0].A_Const && /^[1-9]\d{0,8} ?(ms|s|min|h)?$/.test(String(args[0].A_Const.sval?.sval ?? args[0].A_Const.ival?.ival ?? ""));
const CONSTRAINT_KEYS = ["contype", "conname", "keys", "is_enforced", "initially_valid", "raw_expr", "pktable", "fk_attrs", "pk_attrs", "fk_matchtype", "fk_upd_action", "fk_del_action"];
function safeConstraint(c: Node, existingTable: boolean): boolean {
  if (!only(c, CONSTRAINT_KEYS)) return false;
  switch (c.contype) {
    case "CONSTR_NULL": return true;
    case "CONSTR_NOTNULL": return true;
    case "CONSTR_PRIMARY": case "CONSTR_UNIQUE": return true;
    case "CONSTR_DEFAULT": return isConst(c.raw_expr);
    case "CONSTR_FOREIGN": return plainTable(c.pktable) && c.fk_upd_action === "a" && c.fk_del_action === "a" && !existingTable;
    default: return false; // CHECK, GENERATED, IDENTITY, EXCLUDE …: expressions or behaviour a reviewer should see
  }
}
const safeColumn = (d: Node, existingTable: boolean): boolean => only(d, ["colname", "typeName", "is_local", "constraints"]) && knownType(d.typeName)
  && (d.constraints ?? []).every((x: Node) => safeConstraint(x.Constraint, existingTable));

/** Complete shapes that need no approval. */
function isSafe(type: string, s: Node): boolean {
  switch (type) {
    case "CreateStmt":
      return only(s, ["relation", "tableElts", "oncommit", "if_not_exists"]) && plainTable(s.relation) && s.oncommit === "ONCOMMIT_NOOP"
        && (s.tableElts ?? []).every((e: Node) => e.ColumnDef ? safeColumn(e.ColumnDef, false) : e.Constraint ? safeConstraint(e.Constraint, false) : false);
    case "IndexStmt":
      return only(s, ["idxname", "relation", "accessMethod", "indexParams", "unique", "concurrent", "if_not_exists"]) && plainTable(s.relation) && s.accessMethod === "btree"
        && s.indexParams.every((p: Node) => only(p.IndexElem, ["name", "ordering", "nulls_ordering"]) && p.IndexElem.name);
    case "AlterTableStmt":
      return only(s, ["relation", "cmds", "objtype"]) && s.objtype === "OBJECT_TABLE" && plainTable(s.relation) && s.cmds.every(({ AlterTableCmd: c }: Node) => {
        if (c.subtype === "AT_AddColumn") return only(c, ["subtype", "def", "behavior"]) && safeColumn(c.def.ColumnDef, true);
        if (c.subtype === "AT_SetNotNull") return only(c, ["subtype", "name", "behavior"]);
        return c.subtype === "AT_ColumnDefault" && only(c, ["subtype", "name", "behavior"]); // without an expression: DROP DEFAULT
      });
    case "CommentStmt": return only(s, ["objtype", "object", "comment"]) && ["OBJECT_TABLE", "OBJECT_COLUMN", "OBJECT_SCHEMA", "OBJECT_INDEX"].includes(s.objtype);
    case "VariableSetStmt": return only(s, ["kind", "name", "args", "is_local", "jumble_args"]) && s.kind === "VAR_SET_VALUE" && ["lock_timeout", "statement_timeout"].includes(s.name) && positive(s.args);
    default: return false;
  }
}

// What each statement type means for a reviewer. A type that is missing here is "unknown".
const CLASS: Record<string, [Kind, string]> = {
  DropStmt: ["destructive", "drop-object"], DropdbStmt: ["destructive", "drop-database"], DropTableSpaceStmt: ["destructive", "drop-object"], TruncateStmt: ["destructive", "truncate"],
  RenameStmt: ["destructive", "rename"], AlterObjectSchemaStmt: ["destructive", "move-schema"], DropOwnedStmt: ["destructive", "drop-owned"],
  InsertStmt: ["data", "insert"], UpdateStmt: ["data", "update"], DeleteStmt: ["data", "delete"], MergeStmt: ["data", "merge"], CopyStmt: ["data", "copy"], CreateTableAsStmt: ["data", "create-table-as"],
  CreatePolicyStmt: ["security", "policy"], AlterPolicyStmt: ["security", "policy"], GrantStmt: ["security", "grant-revoke"], GrantRoleStmt: ["security", "role-membership"], CreateRoleStmt: ["security", "role"],
  AlterRoleStmt: ["security", "role"], AlterRoleSetStmt: ["security", "role-setting"], DropRoleStmt: ["security", "role"], AlterDefaultPrivilegesStmt: ["security", "default-privileges"], AlterOwnerStmt: ["security", "owner"],
  ReassignOwnedStmt: ["security", "owner"], CreateTrigStmt: ["security", "trigger"], CreateEventTrigStmt: ["security", "event-trigger"], AlterEventTrigStmt: ["security", "event-trigger"], RuleStmt: ["security", "rule"],
  ViewStmt: ["security", "view"], CreateExtensionStmt: ["security", "extension"], AlterExtensionStmt: ["security", "extension"], AlterExtensionContentsStmt: ["security", "extension"], CreateFunctionStmt: ["security", "routine"],
  AlterFunctionStmt: ["security", "routine"], VariableSetStmt: ["security", "setting"], AlterDatabaseSetStmt: ["security", "database-setting"], AlterDatabaseStmt: ["security", "database-setting"], AlterSystemStmt: ["security", "system-setting"],
  SecLabelStmt: ["security", "security-label"], CreateSchemaStmt: ["security", "schema"], CreateForeignServerStmt: ["security", "foreign"], CreateUserMappingStmt: ["security", "foreign"], LoadStmt: ["security", "load-library"],
  CreatePublicationStmt: ["security", "replication"], AlterPublicationStmt: ["security", "replication"], CreateSubscriptionStmt: ["security", "replication"],
  DoStmt: ["dynamic", "do-block"], CallStmt: ["dynamic", "call"], ExecuteStmt: ["dynamic", "execute"], PrepareStmt: ["dynamic", "prepare"],
};
const ALTER_CLASS: Array<[RegExp, Kind, string]> = [
  [/^AT_(DropColumn|DropConstraint|DropOids|DropExpression|DropIdentity|DetachPartition)/, "destructive", "drop-column-or-constraint"],
  [/^AT_DropNotNull$/, "data", "not-null-removed"], [/^AT_AlterColumnType$/, "destructive", "column-type-change"], [/^AT_SetUnLogged$/, "destructive", "set-unlogged"],
  [/RowSecurity$/, "security", "rls-toggle"], [/^AT_ChangeOwner$/, "security", "owner"], [/^AT_(Enable|Disable)(Always|Replica)?(Trig|Rule)/, "security", "trigger-rule-toggle"],
  [/^AT_ColumnDefault$/, "security", "default-on-existing-column"], // e.g. role default 'owner'
];
/** Never approvable: the file would no longer be what dbmate and this check assume. */
const REFUSED: Record<string, string> = { TransactionStmt: "transaction control inside a migration", ListenStmt: "session command", NotifyStmt: "session command", DiscardStmt: "session command", LockStmt: "explicit lock" };
const PARSE_SETTINGS = new Set(["standard_conforming_strings", "backslash_quote", "escape_string_warning", "session_replication_role"]);
const NOT_APPROVABLE = "scanner-cannot-parse"; // rule name shared with migration-guard.ts (uncovered() never accepts it)

export type AstFinding = Pick<Finding, "kind" | "rule" | "statement">;

function statementsIn(sql: string): Array<{ type: string; node: Node; text: string }> {
  const r = parseSync(sql) as Node;
  if (Math.floor(r.version / 10000) !== PARSER_MAJOR) throw new Error(`parser version ${r.version}`);
  const bytes = Buffer.from(sql, "utf8");
  return (r.stmts ?? []).map((s: Node) => {
    const from = s.stmt_location ?? 0;
    return { type: tag(s.stmt), node: s.stmt[tag(s.stmt)], text: bytes.subarray(from, s.stmt_len ? from + s.stmt_len : undefined).toString("utf8").trim() };
  });
}
/** Settings that change how the server reads SQL or enforces constraints, in any position: SET, ALTER ROLE/DATABASE/FUNCTION
 * … SET, or a set_config() call with a literal name. */
function parseSettings(n: unknown): boolean {
  if (Array.isArray(n)) return n.some(parseSettings);
  if (!n || typeof n !== "object") return false;
  const o = n as Node;
  if (typeof o.kind === "string" && o.kind.startsWith("VAR_") && PARSE_SETTINGS.has(String(o.name ?? "").toLowerCase())) return true;
  if (o.funcname && /(^|\.)set_config$/.test(names(o.funcname))) { // a computed name could be any setting
    const name = o.args?.[0]?.A_Const?.sval?.sval;
    if (typeof name !== "string" || PARSE_SETTINGS.has(name.toLowerCase())) return true;
  }
  return Object.values(o).some(parseSettings);
}
/** Nested statements (data-modifying CTEs, schema elements, SQL-standard bodies …) with their type. */
function nested(n: unknown, out: Array<[string, Node]> = []): Array<[string, Node]> {
  if (Array.isArray(n)) for (const x of n) nested(x, out);
  else if (n && typeof n === "object") for (const [k, v] of Object.entries(n as Node)) { if (/^[A-Z]\w*Stmt$/.test(k) && v && typeof v === "object" && !Array.isArray(v)) out.push([k, v]); nested(v, out); }
  return out;
}

function judge(type: string, s: Node, text: string, prefix = ""): AstFinding[] {
  const out: AstFinding[] = [], add = (kind: Kind, rule: string) => out.push({ kind, rule: prefix + rule, statement: text });
  if (REFUSED[type]) return [{ kind: "unknown", rule: prefix ? `${prefix}${type}` : NOT_APPROVABLE, statement: `${REFUSED[type]}: ${text}` }];
  if (type === "UpdateStmt" && s.relation?.relname === "pg_settings") return [{ kind: "unknown", rule: NOT_APPROVABLE, statement: `changes settings through a view: ${text}` }];
  if (parseSettings(s)) return [{ kind: "unknown", rule: NOT_APPROVABLE, statement: `changes how SQL or constraints behave: ${text}` }];
  if (isSafe(type, s)) return out;
  if (type === "AlterTableStmt") {
    for (const { AlterTableCmd: c } of s.cmds) {
      const hit = ALTER_CLASS.find(([re]) => re.test(c.subtype));
      if (hit) add(hit[1], hit[2]); else if (!isSafe(type, { ...s, cmds: [{ AlterTableCmd: c }] })) add("unknown", `alter-table:${c.subtype}`);
    }
    if (!out.length) add("unknown", "alter-table:shape");
  } else if (CLASS[type]) add(...CLASS[type]);
  else if (type !== "SelectStmt" || !prefix) add("unknown", `not-a-known-safe-form:${type}`);
  if (type === "CreateFunctionStmt" || type === "AlterFunctionStmt") add("dynamic", "routine-body");
  if (type === "DropStmt" && s.behavior === "DROP_CASCADE") add("destructive", "drop-cascade");
  for (const [t, n] of nested(s)) if (t !== "SelectStmt") out.push(...judge(t, n, text, prefix || "nested:"));
  return out;
}

// --- bodies ----------------------------------------------------------------------------------------------------------
/** `create` is the statement itself, so that the body is read with its own parameters and return type. */
function plpgsqlFindings(body: string, create: string): AstFinding[] {
  const out: AstFinding[] = [], show = body.replace(/\s+/g, " ").trim();
  let tree: unknown;
  try { tree = parsePlPgSQLSync(create); } catch (e: any) {
    return [{ kind: "dynamic", rule: "body-not-readable", statement: `${e?.message}: ${show}` }];
  }
  const walk = (n: unknown): void => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!n || typeof n !== "object") return;
    for (const [k, v] of Object.entries(n as Node)) {
      if (/dynexecute|dynfors/i.test(k) || (k === "dynquery" && v)) out.push({ kind: "dynamic", rule: "execute-in-body", statement: show });
      if (k === "PLpgSQL_expr" && typeof v.query === "string" && v.parseMode !== 1) { // 0: whole statement, 1: type name, 2: expression, 3–5: assignment
        const assignment = v.parseMode >= 3, a = assignment ? /^([\s\S]*?)(?::=|=)([\s\S]*)$/.exec(v.query) : null;
        const sql = !v.parseMode ? v.query : a ? `select (${a[1]}\n), (${a[2]}\n)` : `select ${v.query}`;
        try { for (const s of statementsIn(sql)) out.push(...judge(s.type, s.node, s.text, "in-body:")); } catch (e: any) { out.push({ ...(assignment ? { kind: "unknown" as const, rule: NOT_APPROVABLE } : { kind: "dynamic" as const, rule: "body-not-readable" }), statement: `${e?.message}: ${v.query}` }); }
      }
      walk(v);
    }
  };
  walk(tree);
  return out;
}
function bodyFindings(type: string, s: Node, text: string): AstFinding[] {
  const opts: Node[] = (type === "DoStmt" ? s.args : s.options) ?? [], opt = (n: string) => opts.find((o) => o.DefElem?.defname === n)?.DefElem.arg;
  const language = (str(opt("language")) ?? (type === "DoStmt" ? "plpgsql" : "sql")).toLowerCase();
  const as = opt("as"), bodies: string[] = as?.List ? as.List.items.map(str) : as?.String ? [as.String.sval] : [];
  const out: AstFinding[] = [];
  if (opt("security")?.Boolean?.boolval) out.push({ kind: "security", rule: "security-definer", statement: text });
  for (const b of bodies) {
    if (language === "plpgsql") out.push(...plpgsqlFindings(b, type === "DoStmt" ? `create function pg_temp.f() returns void language plpgsql as '${b.replace(/'/g, "''")}'` : text));
    else if (language === "sql") {
      try { for (const x of statementsIn(b)) out.push(...judge(x.type, x.node, x.text, "in-body:")); } catch (e: any) { out.push({ kind: "dynamic", rule: "body-not-readable", statement: `${e?.message}: ${b.trim()}` }); }
    } else out.push({ kind: "dynamic", rule: "body-not-readable", statement: `language ${language}: ${text}` });
  }
  return out;
}

const rerunnable = (type: string, s: Node): boolean => (type === "IndexStmt" && s.concurrent && s.if_not_exists) || (type === "DropStmt" && s.removeType === "OBJECT_INDEX" && s.concurrent && s.missing_ok)
  || (type === "ReindexStmt" && (s.params ?? []).some((p: Node) => p.DefElem?.defname === "concurrently"));

export function classifyAst(file: string, text: string): Finding[] {
  const base = file.split(/[\\/]/).pop()!, version = base.split("_")[0];
  const at = (f: AstFinding): Finding => ({ file, version, ...f });
  if (!/^\d{14}_[a-z0-9_]+\.sql$/.test(base)) return [at({ kind: "unknown", rule: "bad-file-name", statement: base })];
  const { up, transaction, errors } = frame(text);
  if (errors.length) return errors.map((e) => at({ kind: "unknown", rule: NOT_APPROVABLE, statement: e }));
  let statements: ReturnType<typeof statementsIn>;
  try { statements = statementsIn(up); } catch (e: any) { return [at({ kind: "unknown", rule: NOT_APPROVABLE, statement: String(e?.message ?? e) })]; }
  const out: AstFinding[] = [];
  for (const s of statements) {
    out.push(...judge(s.type, s.node, s.text));
    if (["CreateFunctionStmt", "DoStmt"].includes(s.type)) out.push(...bodyFindings(s.type, s.node, s.text));
    if (!transaction && !rerunnable(s.type, s.node)) out.push({ kind: "nontransactional", rule: "statement-not-rerunnable", statement: s.text });
  }
  if (!transaction) {
    out.push({ kind: "nontransactional", rule: "transaction-false", statement: "-- migrate:up transaction:false" });
    if (statements.length !== 1) out.push({ kind: "nontransactional", rule: "statement-not-rerunnable", statement: `${statements.length} statements in a transaction:false file` });
  }
  return out.map(at);
}
