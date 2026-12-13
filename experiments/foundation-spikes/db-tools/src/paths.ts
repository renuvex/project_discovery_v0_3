// The four TypeScript access paths under comparison. Each exposes the same operations so the tests are identical:
//   pg (reference), postgres.js, Kysely + pg (official PostgresDialect), Kysely + postgres.js (kysely-postgres-js).
// The business scope is set transaction-locally (set_config(..., true)) and every query of the unit runs inside the same
// transaction on the same connection.
import pg from "pg";
import postgres from "postgres";
import { Kysely, PostgresDialect, sql } from "kysely";
import { PostgresJSDialect } from "kysely-postgres-js";

export type Order = { id: string; total: string; business_id: string };
export type Tx = {
  pid(): Promise<number>;
  orders(): Promise<Order[]>;
  insert(business: string, id: string, total: string): Promise<void>;
  sumTotal(): Promise<string | null>;
};
export type Path = {
  name: string;
  driver: string;
  inBusiness<T>(business: string | null, fn: (tx: Tx) => Promise<T>): Promise<T>;
  close(): Promise<void>;
};

export function pgPath(url: string, max: number): Path {
  const pool = new pg.Pool({ connectionString: url, max });
  return {
    name: "pg", driver: "pg 8.23.1",
    async inBusiness(business, fn) {
      const c = await pool.connect();
      let broken = false;
      try {
        await c.query("begin");
        if (business) await c.query("select set_config('app.business_id', $1, true)", [business]);
        const tx: Tx = {
          pid: async () => (await c.query("select pg_backend_pid() p")).rows[0].p,
          orders: async () => (await c.query("select id, total, business_id from ledger.business_order order by id")).rows,
          insert: async (b, id, t) => { await c.query("insert into ledger.business_order (business_id, id, order_number, total, currency) values ($1,$2,'o',$3,'TRY')", [b, id, t]); },
          sumTotal: async () => (await c.query("select sum(total) s from ledger.business_order")).rows[0].s,
        };
        const r = await fn(tx);
        await c.query("commit");
        return r;
      } catch (e) {
        try { await c.query("rollback"); } catch { broken = true; }
        throw e;
      } finally {
        c.release(broken);
      }
    },
    close: () => pool.end(),
  };
}

export function postgresJsPath(url: string, max: number): Path {
  const s = postgres(url, { max, onnotice: () => {} });
  return {
    name: "postgres.js", driver: "postgres 4.3.0",
    inBusiness(business, fn) {
      return s.begin(async (t) => {
        if (business) await t`select set_config('app.business_id', ${business}, true)`;
        const tx: Tx = {
          pid: async () => (await t`select pg_backend_pid() p`)[0].p,
          orders: async () => [...await t`select id, total, business_id from ledger.business_order order by id`] as any,
          insert: async (b, id, tot) => { await t`insert into ledger.business_order (business_id, id, order_number, total, currency) values (${b}, ${id}, 'o', ${tot}, 'TRY')`; },
          sumTotal: async () => (await t`select sum(total) s from ledger.business_order`)[0].s,
        };
        return fn(tx);
      }) as any;
    },
    close: () => s.end({ timeout: 5 }),
  };
}

function kyselyPath(db: Kysely<any>, name: string, driver: string, close: () => Promise<void>): Path {
  return {
    name, driver,
    inBusiness(business, fn) {
      return db.transaction().execute(async (trx) => {
        if (business) await sql`select set_config('app.business_id', ${business}, true)`.execute(trx);
        const tx: Tx = {
          pid: async () => (await sql<{ p: number }>`select pg_backend_pid() p`.execute(trx)).rows[0].p,
          orders: () => trx.selectFrom("ledger.business_order").select(["id", "total", "business_id"]).orderBy("id").execute() as any,
          insert: async (b, id, t) => { await trx.insertInto("ledger.business_order").values({ business_id: b, id, order_number: "o", total: t, currency: "TRY" }).execute(); },
          sumTotal: async () => (await trx.selectFrom("ledger.business_order").select((eb) => eb.fn.sum("total").as("s")).executeTakeFirstOrThrow()).s as any,
        };
        return fn(tx);
      });
    },
    close,
  };
}

export function kyselyPgPath(url: string, max: number): Path {
  const db = new Kysely<any>({ dialect: new PostgresDialect({ pool: new pg.Pool({ connectionString: url, max }) }) });
  return kyselyPath(db, "Kysely + pg", "kysely 0.29.9 + PostgresDialect + pg 8.23.1", () => db.destroy());
}

export function kyselyPostgresJsPath(url: string, max: number): Path {
  const db = new Kysely<any>({ dialect: new PostgresJSDialect({ postgres: postgres(url, { max, onnotice: () => {} }) }) });
  return kyselyPath(db, "Kysely + postgres.js", "kysely 0.29.9 + kysely-postgres-js 5.1.0 + postgres 4.3.0", () => db.destroy());
}
