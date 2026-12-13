// Database tools experiment, access paths (V1–V3, V10). Criteria: docs/research/database-access-and-migrations.md §5.
// Same assertions for every path; the schema comes from the dbmate migrations (run as the non-superuser owner).
// Run: node --env-file=../.env --test --test-concurrency=1 test/paths.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import pg from "pg";
import { dbmate, recreate, type Env } from "../src/setup.ts";
import { kyselyPgPath, kyselyPostgresJsPath, pgPath, postgresJsPath, type Path } from "../src/paths.ts";

const LINT = pathToFileURL(resolve(import.meta.dirname, "../../../arch-spike/services/api/src/isolation-lint.ts")).href;
const A = randomUUID(), B = randomUUID();
const AMOUNTS = ["0.1", "0.2", "12345678901234567890.123456789012345678", "-0.000000000000000001", "1005.00"];
let env: Env;

const makers: Array<(url: string, max: number) => Path> = [pgPath, postgresJsPath, kyselyPgPath, kyselyPostgresJsPath];

before(async () => {
  env = await recreate();
  const r = await dbmate(env, ["up"]).done;
  assert.equal(r.code, 0, r.stderr);
  const owner = new pg.Client({ connectionString: env.owner });
  await owner.connect();
  await owner.query("insert into core.business values ($1, 'A'), ($2, 'B')", [A, B]);
  await owner.end();
});

const errOf = (p: Promise<unknown>) => p.then(() => null, (e: any) => e);

for (const make of makers) {
  test(`${make.name}: V1 isolation, fail-closed scope, cross-business write rejected`, async () => {
    const path = make(env.app, 2);
    try {
      const ia = randomUUID(), ib = randomUUID();
      await path.inBusiness(A, (tx) => tx.insert(A, ia, "10.00"));
      await path.inBusiness(B, (tx) => tx.insert(B, ib, "20.00"));
      const seenA = await path.inBusiness(A, (tx) => tx.orders());
      assert.ok(seenA.some((o) => o.id === ia) && !seenA.some((o) => o.id === ib));
      assert.ok(seenA.every((o) => o.business_id === A));
      const noScope = await errOf(path.inBusiness(null, (tx) => tx.orders()));
      assert.match(String(noScope?.message), /no business set/);
      const cross = await errOf(path.inBusiness(A, (tx) => tx.insert(B, randomUUID(), "1")));
      assert.match(String(cross?.message), /row-level security/);
    } finally {
      await path.close();
    }
  });

  test(`${make.name}: V2 numeric stays an exact string on read and in sums`, async () => {
    const path = make(env.app, 2);
    const biz = randomUUID();
    const owner = new pg.Client({ connectionString: env.owner }); await owner.connect();
    await owner.query("insert into core.business values ($1, 'N')", [biz]); await owner.end();
    try {
      for (const a of AMOUNTS) await path.inBusiness(biz, (tx) => tx.insert(biz, randomUUID(), a));
      const rows = await path.inBusiness(biz, (tx) => tx.orders());
      for (const r of rows) assert.equal(typeof r.total, "string", `${path.name} returned ${typeof r.total}`);
      assert.deepEqual(rows.map((r) => r.total).sort(), [...AMOUNTS].map((a) => a === "1005.00" ? "1005.00" : a).sort());
      const sum = await path.inBusiness(biz, (tx) => tx.sumTotal());
      assert.equal(typeof sum, "string");
      assert.equal(sum, "12345678901234568895.423456789012345677");
    } finally {
      await path.close();
    }
  });

  test(`${make.name}: V3 one connection per unit; no scope leaks through a one-connection pool under interleaving`, async () => {
    const path = make(env.app, 1);
    try {
      const pids = await path.inBusiness(A, async (tx) => [await tx.pid(), await tx.orders().then(() => 0), await tx.pid()]);
      assert.equal(pids[0], pids[2]);
      const runs = await Promise.all(Array.from({ length: 30 }, (_, i) => {
        const biz = i % 2 ? A : B;
        return path.inBusiness(biz, async (tx) => ({ biz, rows: await tx.orders() }));
      }));
      for (const r of runs) assert.ok(r.rows.every((o) => o.business_id === r.biz));
      // After scoped units on the same pooled connection, an unscoped unit still fails closed.
      assert.match(String((await errOf(path.inBusiness(null, (tx) => tx.orders())))?.message), /no business set/);
    } finally {
      await path.close();
    }
  });
}

test("V2, V3, V10 Python (psycopg 3.3.9): same migrations, exact Decimal, fail-closed scope", () => {
  const out = execFileSync("uv", ["run", "--quiet", "python", "check.py"], {
    cwd: resolve(import.meta.dirname, "../py"), env: { ...process.env, APP_URL: env.app, BIZ: A }, encoding: "utf8",
  });
  const r = JSON.parse(out);
  assert.equal(r.decimal_exact, true);
  assert.equal(r.no_scope_error, true);
  assert.equal(r.only_own_business, true);
  assert.equal(r.same_backend, true);
});

test("V1 catalog check (isolation-lint from the architecture spike) finds no gap in the migrated schema", async () => {
  const { findIsolationGaps } = await import(LINT);
  const admin = new pg.Client({ connectionString: env.admin }); await admin.connect();
  try {
    await admin.query("set search_path = public, sec, core, ledger");
    const gaps = await findIsolationGaps(admin, { allowSecurityDefiner: ["business_name(uuid)", "sec.business_name(uuid)"] });
    assert.deepEqual(gaps, []);
  } finally {
    await admin.end();
  }
});

after(() => {});
