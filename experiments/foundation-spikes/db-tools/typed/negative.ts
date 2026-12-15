// Compile-time negative cases. Each line marked CASE must be rejected by the TypeScript compiler; `tsc --noEmit`
// fails if any of them compiles ("unused @ts-expect-error"). The test also strips the markers and counts the errors.
// This file is type-checked only, never executed.
import type { Kysely, Transaction } from "kysely";
import type { Database } from "./schema.ts";

export async function cases(db: Kysely<Database>, trx: Transaction<Database>) {
  // CASE wrong-column: a column that does not exist
  // @ts-expect-error
  await trx.selectFrom("ledger.business_order").select(["totl"]).execute();

  // CASE wrong-table: a table that does not exist
  // @ts-expect-error
  await trx.selectFrom("ledger.orders").selectAll().execute();

  // CASE money-as-number: numeric written as a JavaScript number
  // @ts-expect-error
  await trx.insertInto("ledger.business_order").values({ business_id: "b", id: "i", order_number: "1", total: 12.5, currency: "TRY", note: null }).execute();

  // CASE missing-required: insert without the required currency
  // @ts-expect-error
  await trx.insertInto("ledger.business_order").values({ business_id: "b", id: "i", order_number: "1", total: "12.50", note: null }).execute();

  // CASE wrong-where-type: comparing a text column with a number
  // @ts-expect-error
  await trx.selectFrom("ledger.business_order").selectAll().where("order_number", "=", 42).execute();

  // CASE money-read-as-number: the selected numeric is a string, not a number
  const rows = await trx.selectFrom("ledger.business_order").select(["total"]).execute();
  // @ts-expect-error
  const asNumber: number = rows[0].total;
  void asNumber;

  // CASE wrong-update-column: update of a column that does not exist
  // @ts-expect-error
  await trx.updateTable("ledger.business_order").set({ amount: "1.00" }).execute();

  // CASE cross-table-column: a column of another table in the where clause
  // @ts-expect-error
  await trx.selectFrom("ledger.business_order").selectAll().where("name", "=", "x").execute();

  // CASE null-into-not-null: null for a NOT NULL column
  // @ts-expect-error
  await trx.updateTable("ledger.business_order").set({ currency: null }).execute();

  // CASE unknown-operator: an operator that does not exist
  // @ts-expect-error
  await trx.selectFrom("ledger.business_order").selectAll().where("currency", "===", "TRY").execute();

  void db;
}
