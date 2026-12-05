// Veri çekme betiklerinin ortak veritabanı yardımcıları (mimari deneme).
import { createHash } from "node:crypto";
import pg from "pg";

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

// Bir sayfanın ham yanıtı ve ondan türeyen bütün normalize kayıtlar tek işlemde yazılır:
// ya hepsi kalıcı olur ya hiçbiri (yarım sipariş/kalem kalmaz). Hata olursa geri alınır ve yukarı iletilir.
export async function inTx<T>(db: pg.Client, fn: () => Promise<T>): Promise<T> {
  await db.query("begin");
  try {
    const out = await fn();
    await db.query("commit");
    return out;
  } catch (e) {
    await db.query("rollback").catch(() => {});
    throw e;
  }
}

export async function ensureRawSchema(db: pg.Client) {
  await db.query(`
    create table if not exists raw_provider_response (
      id bigserial primary key,
      tenant_id text not null, provider text not null, store_id text not null,
      query_name text not null, variables jsonb not null, api_version text not null,
      fetched_at timestamptz not null default now(),
      body_sha256 text not null, body text not null
    );
    alter table raw_provider_response add column if not exists last_seen_at timestamptz;
    alter table raw_provider_response add column if not exists query_sha256 text;
    create index if not exists raw_provider_response_dedup
      on raw_provider_response (tenant_id, provider, store_id, query_name, body_sha256);`);
}

// Aynı sorgu + değişkenler için aynı gövde (aynı hash) daha önce saklandıysa yeni kopya yazılmaz;
// mevcut kayıt yeniden kullanılır ve yalnız last_seen_at güncellenir. fetched_at ilk alınma anı olarak kalır.
export async function saveRaw(
  db: pg.Client,
  r: { tenantId: string; provider: string; storeId: string; queryName: string; variables: unknown; apiVersion: string; body: string; querySha?: string },
): Promise<{ id: string; reused: boolean }> {
  const hash = sha256(r.body);
  const vars = JSON.stringify(r.variables);
  const found = await db.query(
    `update raw_provider_response set last_seen_at = now()
     where id = (select id from raw_provider_response
                 where tenant_id=$1 and provider=$2 and store_id=$3 and query_name=$4 and body_sha256=$5 and variables=$6::jsonb
                 order by id limit 1)
     returning id`,
    [r.tenantId, r.provider, r.storeId, r.queryName, hash, vars],
  );
  if (found.rows[0]) return { id: found.rows[0].id, reused: true };
  const ins = await db.query(
    `insert into raw_provider_response (tenant_id, provider, store_id, query_name, variables, api_version, body_sha256, body, query_sha256)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`,
    [r.tenantId, r.provider, r.storeId, r.queryName, vars, r.apiVersion, hash, r.body, r.querySha ?? null],
  );
  return { id: ins.rows[0].id, reused: false };
}
