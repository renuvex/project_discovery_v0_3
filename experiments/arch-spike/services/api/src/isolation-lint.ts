// Schema check for tenant isolation (T4 research spike). Reads the PostgreSQL catalog and reports database objects whose
// shape lets one business read, change, link to or learn about another business's rows despite row-level security:
//   rls-not-forced            tenant table without ENABLE + FORCE ROW LEVEL SECURITY
//   no-policy                 tenant table with row-level security but no policy (every non-owner read is empty)
//   policy-not-business-scoped permissive policy whose USING / WITH CHECK expression is not one sanctioned form:
//                             `business_id = app_business_id()`, reversed, or with `(select app_business_id())`
//                             (e.g. `using (true)`, or the right test ORed with more). Permissive policies are ORed, so
//                             several sanctioned ones together are still sanctioned. Extra conditions belong in
//                             RESTRICTIVE policies, which are ANDed and are not reported. A safe design outside this form
//                             (permissive `true` + restrictive business test) is reported too. Assumes `public` is on the
//                             session's search_path (otherwise pg_get_expr qualifies the function name).
//   owner-bypasses-rls        tenant table owned by a superuser or BYPASSRLS role (views and definer functions it creates
//                             ignore row-level security; FORCE has no effect on such a role)
//   member-of-owner           non-superuser login role that is a member, directly or through other roles, of a tenant
//                             table's owner (it could turn row-level security off)
//   privilege-bypasses-rls    TRUNCATE, TRIGGER or REFERENCES granted on a tenant table to a role other than its owner
//                             (TRUNCATE empties every business; triggers and references act outside the policy)
//   fk-without-business       foreign key between two tenant tables that does not pair business_id with business_id
//                             (referential checks bypass row-level security, so a row can point into another business)
//   unique-without-business   unique index on a tenant table whose key columns do not include business_id (a duplicate
//                             error reveals that the value exists in another business; INCLUDE columns do not count)
//   view-owner-rights         view reading tenant data, directly or through other views, without security_invoker
//   matview-over-tenant-data  materialized view reading tenant data, directly or through views (no row-level security)
//   security-definer          SECURITY DEFINER function not on the reviewed allowlist
//   definer-unsafe            SECURITY DEFINER function (allowlisted or not) whose search_path is not fixed with pg_temp
//                             last (otherwise a caller's temporary table or function shadows the ones it reads), or that
//                             is owned by a superuser / BYPASSRLS role. Functions reached through views are not traced.
// A tenant table is any table with a business_id column in a non-system schema (all user schemas are checked unless
// `schemas` is given). The check finds structural gaps; it does not prove that a policy is correct.
// Spike code, not product code.
import type pg from "pg";

export type IsolationGap = { kind: string; object: string };

// Policy expressions the check accepts, as pg_get_expr prints them.
const SANCTIONED_POLICY = String.raw`^\((business_id = app_business_id\(\)|app_business_id\(\) = business_id|business_id = \( SELECT app_business_id\(\) AS app_business_id\))\)$`;

export async function findIsolationGaps(
  db: pg.ClientBase,
  opts: { schemas?: string[]; allowSecurityDefiner?: string[]; allowGlobalUnique?: string[] } = {},
): Promise<IsolationGap[]> {
  const gaps: IsolationGap[] = [];
  const add = (kind: string, rows: Array<{ object: string }>) => rows.forEach((r) => gaps.push({ kind, object: r.object }));
  const schemas = opts.schemas ?? null;
  // $1: optional schema list; null means every user schema.
  const inScope = (alias: string) => `(${alias}.nspname not in ('pg_catalog', 'information_schema') and ${alias}.nspname not like 'pg\\_%'
    and ($1::text[] is null or ${alias}.nspname = any ($1::text[])))`;
  const qualified = (ns: string, rel: string) => `case when ${ns}.nspname = 'public' then ${rel}.relname else ${ns}.nspname || '.' || ${rel}.relname end`;

  const tenantTables = `
    select c.oid, ${qualified("n", "c")} as name, c.relrowsecurity, c.relforcerowsecurity, c.relowner, c.relacl,
           a.attnum as business_attnum
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    join pg_attribute a on a.attrelid = c.oid and a.attname = 'business_id' and not a.attisdropped
    where ${inScope("n")} and c.relkind in ('r', 'p')`;

  add("rls-not-forced", (await db.query(
    `select name as object from (${tenantTables}) t where not (relrowsecurity and relforcerowsecurity) order by 1`,
    [schemas])).rows);

  add("no-policy", (await db.query(
    `select name as object from (${tenantTables}) t
     where relrowsecurity and not exists (select 1 from pg_policy p where p.polrelid = t.oid) order by 1`, [schemas])).rows);

  add("policy-not-business-scoped", (await db.query(
    `select t.name || '.' || p.polname as object
     from pg_policy p join (${tenantTables}) t on t.oid = p.polrelid
     where p.polpermissive and (
           (p.polqual is not null and pg_get_expr(p.polqual, p.polrelid) !~ $2)
        or (p.polwithcheck is not null and pg_get_expr(p.polwithcheck, p.polrelid) !~ $2))
     order by 1`, [schemas, SANCTIONED_POLICY])).rows);

  add("owner-bypasses-rls", (await db.query(
    `select name as object from (${tenantTables}) t join pg_roles r on r.oid = t.relowner
     where r.rolsuper or r.rolbypassrls order by 1`, [schemas])).rows);

  add("member-of-owner", (await db.query(
    `select distinct m.rolname || ' in ' || o.rolname as object
     from (${tenantTables}) t join pg_roles o on o.oid = t.relowner
     join pg_roles m on m.rolcanlogin and not m.rolsuper and m.oid <> t.relowner
     where pg_has_role(m.oid, t.relowner, 'MEMBER') order by 1`, [schemas])).rows);

  add("privilege-bypasses-rls", (await db.query(
    `select distinct t.name || ' ' || x.privilege_type || ' to ' || coalesce(g.rolname, 'public') as object
     from (${tenantTables}) t cross join lateral aclexplode(t.relacl) x
     left join pg_roles g on g.oid = x.grantee
     where x.privilege_type in ('TRUNCATE', 'TRIGGER', 'REFERENCES') and x.grantee <> t.relowner
     order by 1`, [schemas])).rows);

  // business_id must be paired position by position with business_id on the referenced side.
  add("fk-without-business", (await db.query(
    `select f.conname || ' on ' || src.name as object
     from pg_constraint f
     join (${tenantTables}) src on src.oid = f.conrelid
     join (${tenantTables}) dst on dst.oid = f.confrelid
     where f.contype = 'f'
       and not exists (select 1 from unnest(f.conkey, f.confkey) as k(src_att, dst_att)
                       where k.src_att = src.business_attnum and k.dst_att = dst.business_attnum)
     order by 1`, [schemas])).rows);

  add("unique-without-business", (await db.query(
    `select ${qualified("ns", "ic")} as object
     from pg_index i
     join (${tenantTables}) t on t.oid = i.indrelid
     join pg_class ic on ic.oid = i.indexrelid
     join pg_namespace ns on ns.oid = ic.relnamespace
     where i.indisunique
       and not (t.business_attnum = any ((i.indkey::int2[])[0:i.indnkeyatts - 1]))
       and not (ic.relname = any ($2::text[]))
     order by 1`, [schemas, opts.allowGlobalUnique ?? []])).rows);

  // Views and materialized views that read a tenant table directly or through any chain of views.
  const readsTenantData = `
    with recursive reads(view_oid, rel_oid) as (
      select rw.ev_class, d.refobjid from pg_rewrite rw
      join pg_depend d on d.classid = 'pg_rewrite'::regclass and d.objid = rw.oid and d.refclassid = 'pg_class'::regclass
      where d.refobjid <> rw.ev_class
      union
      select r.view_oid, d.refobjid from reads r
      join pg_rewrite rw on rw.ev_class = r.rel_oid
      join pg_depend d on d.classid = 'pg_rewrite'::regclass and d.objid = rw.oid and d.refclassid = 'pg_class'::regclass
      where d.refobjid <> rw.ev_class
    )
    select distinct r.view_oid from reads r
    join pg_attribute a on a.attrelid = r.rel_oid and a.attname = 'business_id' and not a.attisdropped
    join pg_class c on c.oid = r.rel_oid and c.relkind in ('r', 'p')`;
  // Checked in every schema: a view anywhere over a tenant table is a path to it.
  const anyView = (kind: string) => `
    select ${qualified("n", "v")} as object from pg_class v join pg_namespace n on n.oid = v.relnamespace
    where v.relkind = '${kind}' and n.nspname not in ('pg_catalog', 'information_schema') and n.nspname not like 'pg\\_%'
      and v.oid in (${readsTenantData})`;
  add("view-owner-rights", (await db.query(
    `${anyView("v")} and not coalesce((select option_value::boolean from pg_options_to_table(v.reloptions)
                                        where option_name = 'security_invoker'), false)
     order by 1`)).rows);
  add("matview-over-tenant-data", (await db.query(`${anyView("m")} order by 1`)).rows);

  const definers = `
    select p.oid::regprocedure::text as object, p.proconfig, r.rolsuper, r.rolbypassrls
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace join pg_roles r on r.oid = p.proowner
    where p.prosecdef and ${inScope("n")}`;
  add("security-definer", (await db.query(
    `select object from (${definers}) d where not (object = any ($2::text[])) order by 1`,
    [schemas, opts.allowSecurityDefiner ?? []])).rows);
  add("definer-unsafe", (await db.query(
    `select object from (${definers}) d
     where rolsuper or rolbypassrls
        or not exists (select 1 from unnest(coalesce(proconfig, '{}')) s
                       where s like 'search\\_path=%' and s ~ 'pg_temp"?$')
     order by 1`, [schemas])).rows);

  return gaps;
}
