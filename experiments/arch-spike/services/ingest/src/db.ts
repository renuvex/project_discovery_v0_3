// Veri çekme betiklerinin ortak veritabanı yardımcıları (mimari deneme).
import { createHash } from "node:crypto";
import pg from "pg";

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

// Normalizasyon kuralı sürümü: normalize tabloların nasıl üretildiği değişince artırılır; sürüm satırlarına yazılır.
export const NORM_VERSION = "2026-12-05.1";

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
      on raw_provider_response (tenant_id, provider, store_id, query_name, body_sha256);

    -- İçerik tek kopya saklanır; her ALIM ise ayrı bir gözlem olayıdır. A → B → A sırasında son gözlem A'dır;
    -- yeniden kurulum içerik kaydının ilk alınma zamanına değil, bu gözlem zaman çizgisine bakar.
    create table if not exists raw_observation (
      raw_response_id bigint not null references raw_provider_response(id),
      observed_at timestamptz not null,
      primary key (raw_response_id, observed_at)
    );
    -- Bu tablodan önceki alımlar (yalnız bir kez, tablo boşken): bilinen iki an (ilk alınma ve son görülme) gözlem olarak
    -- eklenir. Sonraki her alım saveRaw içinde kendi gözlemini yazar; her başlangıçta bütün tabloyu taramak gerekmez.
    do $$ begin
      if not exists (select 1 from raw_observation) then
        insert into raw_observation
          select id, fetched_at from raw_provider_response
          union select id, last_seen_at from raw_provider_response where last_seen_at is not null
        on conflict do nothing;
      end if;
    end $$;

    -- Kanonik içerik özeti (sürüm 2): JSON dizisi olarak kodlanır (ayırıcı/boş değer çakışması olmaz), zaman damgaları
    -- UTC epoch sayısına (oturum saat diliminden bağımsız), sayılar ölçeği kırpılmış biçime, metinler NFC'ye çevrilir.
    create or replace function canon_hash_v2(parts jsonb) returns text language sql immutable strict as $f$
      select 'v2:' || encode(sha256(convert_to(parts::text, 'UTF8')), 'hex')
    $f$;
    create or replace function canon_ts(t timestamptz) returns numeric language sql immutable as $f$
      select extract(epoch from t)
    $f$;
    create or replace function canon_num(n numeric) returns numeric language sql immutable as $f$
      select trim_scale(n)
    $f$;
    create or replace function canon_txt(s text) returns text language sql immutable as $f$
      select normalize(s, NFC)
    $f$;`);
}

// observedAt: Date (milisaniye) veya PostgreSQL metni (mikrosaniye dahil, ofsetli). Veritabanında üretilen zaman metin olarak
// taşınır; JS Date'e çevrilirse mikrosaniye kaybolur ve aynı gözlem farklı an gibi görünür.
export type RawRef = { id: string; reused: boolean; observedAt: Date | string };

// Aynı kaynak sorgusu (sorgu adı + değişkenler + API sürümü + sorgu metni özeti) için aynı gövde daha önce saklandıysa
// yeni kopya yazılmaz; yalnız gözlem olayı eklenir. Aynı anahtarla paralel çalışan işlemler işlem kilidiyle sıraya girer.
export async function saveRaw(
  db: pg.Client,
  r: { tenantId: string; provider: string; storeId: string; queryName: string; variables: unknown; apiVersion: string; body: string; querySha?: string; observedAt?: Date | string },
): Promise<RawRef> {
  const hash = sha256(r.body);
  const vars = JSON.stringify(r.variables);
  const lockKey = [r.tenantId, r.provider, r.storeId, r.queryName, hash].join("|");
  await db.query(`select pg_advisory_xact_lock(hashtextextended($1, 0))`, [lockKey]);
  // Gözlem anı = yanıtın kaynaktan ALINDIĞI an (çağıran verir). Verilmezse veritabanı saati kullanılır.
  // Paralel işçilerde eski bir yanıt geç yazılsa bile alındığı anla kaydedilir; daha yeni sanılmaz.
  const now: Date | string = r.observedAt ?? ((await db.query(`select clock_timestamp()::text as t`)).rows[0].t as string);
  const found = await db.query(
    `update raw_provider_response set last_seen_at = greatest(coalesce(last_seen_at, fetched_at), $8)
     where id = (select id from raw_provider_response
                 where tenant_id=$1 and provider=$2 and store_id=$3 and query_name=$4 and body_sha256=$5 and variables=$6::jsonb
                   and api_version=$7 and query_sha256 is not distinct from $9
                 order by id limit 1)
     returning id`,
    [r.tenantId, r.provider, r.storeId, r.queryName, hash, vars, r.apiVersion, now, r.querySha ?? null],
  );
  let id: string, reused: boolean;
  if (found.rows[0]) { id = found.rows[0].id; reused = true; }
  else {
    const ins = await db.query(
      `insert into raw_provider_response (tenant_id, provider, store_id, query_name, variables, api_version, body_sha256, body, query_sha256, fetched_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id`,
      [r.tenantId, r.provider, r.storeId, r.queryName, vars, r.apiVersion, hash, r.body, r.querySha ?? null, now],
    );
    id = ins.rows[0].id; reused = false;
  }
  await db.query(`insert into raw_observation values ($1, $2) on conflict do nothing`, [id, now]);
  return { id, reused, observedAt: now };
}
