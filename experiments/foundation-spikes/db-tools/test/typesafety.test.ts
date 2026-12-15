// Kysely + pg type-safety check: compile-time rejection of wrong columns, tables, money types and queries (typed/),
// plus the same code at run time against PostgreSQL 18 with RLS, exact decimals and transaction-scoped business.
// Run: node --env-file=../.env --test --test-concurrency=1 test/typesafety.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { sql } from "kysely";
import { dbmate, recreate } from "../src/setup.ts";
import { connect, inBusiness, insertOrder, listOrders, rawCount, totalsByCurrency } from "../typed/repo.ts";

const ROOT = resolve(import.meta.dirname, "..");
const TSC = resolve(ROOT, "node_modules/typescript/bin/tsc");
const tsc = (project: string) => {
  try { execFileSync(process.execPath, [TSC, "-p", project], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); return { code: 0, out: "" }; }
  catch (e: any) { return { code: e.status ?? 1, out: `${e.stdout ?? ""}${e.stderr ?? ""}` }; }
};
function copyTyped(): string {
  // Inside this package's node_modules, so that "kysely", "pg" and @types/pg resolve exactly as for typed/ itself.
  mkdirSync(resolve(ROOT, "node_modules/.cache"), { recursive: true });
  const dir = mkdtempSync(join(ROOT, "node_modules/.cache/typed-"));
  cpSync(resolve(ROOT, "typed"), dir, { recursive: true });
  return dir;
}

test("compile time: the typed code compiles and every negative case is rejected (unused @ts-expect-error would fail)", () => {
  const r = tsc(resolve(ROOT, "typed/tsconfig.json"));
  assert.equal(r.code, 0, r.out);
});

test("compile time: with the markers removed, each of the 10 cases produces its own compiler error", () => {
  const dir = copyTyped();
  try {
    const neg = readFileSync(join(dir, "negative.ts"), "utf8");
    const caseCount = (neg.match(/\/\/ CASE /g) ?? []).length;
    writeFileSync(join(dir, "negative.ts"), neg.replaceAll("// @ts-expect-error", ""));
    const r = tsc(join(dir, "tsconfig.json"));
    const lines = new Set([...r.out.matchAll(/negative\.ts\((\d+),\d+\): error TS\d+/g)].map((m) => m[1]));
    console.log(`negative cases: ${caseCount}, distinct error lines: ${lines.size}`);
    assert.equal(caseCount, 10);
    assert.equal(lines.size, caseCount, r.out);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("compile time control: if money columns accepted numbers, the money case would compile and the check fails", () => {
  const dir = copyTyped();
  try {
    const schema = readFileSync(join(dir, "schema.ts"), "utf8");
    writeFileSync(join(dir, "schema.ts"), schema.replace("ColumnType<string, string, string>", "ColumnType<string, string | number, string | number>"));
    const r = tsc(join(dir, "tsconfig.json"));
    assert.notEqual(r.code, 0);
    assert.match(r.out, /negative\.ts\(\d+,\d+\): error TS2578/, "unused @ts-expect-error at the money case");
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("no escape hatches: the typed code uses no Kysely<any>, `as any` or `: any`", () => {
  for (const f of readdirSync(resolve(ROOT, "typed")).filter((x) => x.endsWith(".ts"))) {
    const text = readFileSync(resolve(ROOT, "typed", f), "utf8").replace(/\/\/.*$/gm, "");
    assert.ok(!/Kysely<any>|\bas any\b|:\s*any\b/.test(text), f);
  }
});

test("run time: exact decimals, RLS isolation, fail-closed without scope, no scope leak across pooled transactions", async () => {
  const env = await recreate();
  assert.equal((await dbmate(env, ["up"]).done).code, 0);
  const owner = connect(env.owner, 1);
  const a = randomUUID(), b = randomUUID();
  await sql`insert into core.business values (${a}, 'A'), (${b}, 'B')`.execute(owner);
  await owner.destroy();
  const db = connect(env.app, 1); // one connection: a leaked scope would be visible to the next transaction
  try {
    await inBusiness(db, a, async (trx) => {
      await insertOrder(trx, { business_id: a, id: randomUUID(), order_number: "1", total: "12345678901234567890.123456789012345678", currency: "TRY", note: null });
      await insertOrder(trx, { business_id: a, id: randomUUID(), order_number: "2", total: "0.000000000000000001", currency: "TRY", note: null });
      await insertOrder(trx, { business_id: a, id: randomUUID(), order_number: "3", total: "10.10", currency: "USD", note: null });
    });
    await inBusiness(db, b, (trx) => insertOrder(trx, { business_id: b, id: randomUUID(), order_number: "9", total: "1.00", currency: "TRY", note: null }));
    const totals = await inBusiness(db, a, totalsByCurrency);
    assert.deepEqual(totals, [{ currency: "TRY", total: "12345678901234567890.123456789012345679" }, { currency: "USD", total: "10.10" }]);
    const rows = await inBusiness(db, a, listOrders);
    assert.equal(typeof rows[0].total, "string");
    assert.equal(await inBusiness(db, b, rawCount), 1, "business B sees only its own row");
    await assert.rejects(db.selectFrom("ledger.business_order").selectAll().execute(), /no business set/, "no scope: fail closed");
    await assert.rejects(inBusiness(db, a, (trx) => insertOrder(trx, { business_id: b, id: randomUUID(), order_number: "x", total: "1.00", currency: "TRY", note: null })),
      /row-level security/, "writing another business's row is refused");
  } finally {
    await db.destroy();
  }
});
