// Kysely + pg with a typed Database (no Kysely<any>, no `as any`). Raw SQL stays available through the typed `sql`
// template; transactions are explicit; the business scope uses the İP-3 mechanism (set_config inside the transaction),
// which is a recorded limit: D-034's final verified-scope function is not part of this check.
import { Kysely, PostgresDialect, sql, type Transaction } from "kysely";
import pg from "pg";
import type { Database, NewBusinessOrder } from "./schema.ts";

export function connect(url: string, max = 4): Kysely<Database> {
  return new Kysely<Database>({ dialect: new PostgresDialect({ pool: new pg.Pool({ connectionString: url, max }) }) });
}

/** Runs `fn` in one transaction with the business scope set for that transaction only. */
export async function inBusiness<T>(db: Kysely<Database>, businessId: string, fn: (trx: Transaction<Database>) => Promise<T>): Promise<T> {
  return db.transaction().execute(async (trx) => {
    await sql`select set_config('app.business_id', ${businessId}, true)`.execute(trx);
    return fn(trx);
  });
}

export async function insertOrder(trx: Transaction<Database>, order: NewBusinessOrder): Promise<void> {
  await trx.insertInto("ledger.business_order").values(order).execute();
}

export async function listOrders(trx: Transaction<Database>) {
  return trx.selectFrom("ledger.business_order").select(["id", "order_number", "total", "currency"]).orderBy("order_number").execute();
}

/** Exact money total per currency, as text (never a float). */
export async function totalsByCurrency(trx: Transaction<Database>): Promise<Array<{ currency: string; total: string | null }>> {
  return trx.selectFrom("ledger.business_order")
    .select(["currency", sql<string | null>`sum(total)::text`.as("total")])
    .groupBy("currency").orderBy("currency").execute();
}

/** Raw SQL remains possible and typed by its declared row shape. */
export async function rawCount(trx: Transaction<Database>): Promise<number> {
  const r = await sql<{ n: number }>`select count(*)::int as n from ledger.business_order`.execute(trx);
  return r.rows[0].n;
}
