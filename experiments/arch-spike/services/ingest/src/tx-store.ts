// Tahsilat işlemlerinin sürümlü saklanması (mimari deneme).
//
// Bir işlem kimliği zaman içinde durum, tutar veya alan değiştirebilir (ikas şeması: PENDING/AUTHORIZED/SUCCESS/FAILED/CANCELLED;
// türler SALE/REFUND/VOID) ya da kaynaktan kaybolabilir. Yapı (fiyat geçmişiyle aynı kalıp):
// - payment_transaction_state: her işlem için TEK satır (güncel durum) + içerik özeti. Toplamlar YALNIZ buradan alınır,
//   böylece aynı işlemin eski sürümleri iki kez sayılmaz.
// - payment_transaction_version: yalnız durum DEĞİŞTİĞİNDE eklenen geçmiş satırları.
// - Bir siparişin bütün işlemleri TEK SQL deyimiyle karşılaştırılır ve yazılır (işlem sayısıyla sorgu sayısı artmaz).
// - Daha önce görülüp artık kaynakta dönmeyen işlem "kaynakta yok" durumuna geçer ve geçmişe yazılır; sessizce sayılmaya devam etmez.
// - Özet, saklanan anlamlı alanlardan SQL içinde hesaplanır (tx_state_hash); sorguya yeni alan eklemek sahte değişiklik üretmez.
import pg from "pg";
import { LosslessNumber } from "lossless-json";

const dec = (v: unknown): string | null => (v instanceof LosslessNumber ? v.value : v == null ? null : String(v));
const iso = (v: unknown): string | null => {
  if (v == null) return null;
  const s = v instanceof LosslessNumber ? v.value : String(v);
  return (/^\d+$/.test(s) ? new Date(Number(BigInt(s))) : new Date(s)).toISOString();
};

const COLS = `type text, status text, amount numeric, currency_code text, created_at timestamptz, processed_at timestamptz,
  deleted boolean, gateway_code text, gateway_name text, payment_method text, method_name text, card_association text,
  card_type text, card_family text, bank_name text, installment_count numeric, installment_rate numeric,
  installment_original_rate numeric, installment_total numeric`;
const NAMES = `type, status, amount, currency_code, created_at, processed_at, deleted, gateway_code, gateway_name, payment_method,
  method_name, card_association, card_type, card_family, bank_name, installment_count, installment_rate, installment_original_rate,
  installment_total`;

export async function ensureTxSchema(db: pg.Client) {
  await db.query(`
    -- Eski yapı (benzersizlik: işlem + durum + tutar) aynı işlemin değişen sürümlerini ayrı işlem gibi saklıyordu.
    -- Silinmez; _legacy adıyla kalır. Yeni yapı ham yanıtlardan yeniden kurulabilir (reprocess-transactions.ts).
    do $$ begin
      if exists (select 1 from information_schema.tables where table_name = 'payment_transaction_version')
         and not exists (select 1 from information_schema.columns
                         where table_name = 'payment_transaction_version' and column_name = 'content_sha256') then
        alter table payment_transaction_version rename to payment_transaction_version_legacy;
      end if;
    end $$;

    create or replace function tx_state_hash(t text, s text, amt numeric, cur text, ca timestamptz, pa timestamptz, del boolean,
      absent boolean, gc text, gn text, pm text, mn text, cas text, ct text, cf text, bn text,
      ic numeric, ir numeric, ior numeric, it numeric)
    returns text language sql immutable as $f$
      select encode(sha256(convert_to(concat_ws('|', coalesce(t,'~'), coalesce(s,'~'), coalesce(trim_scale(amt)::text,'~'),
        coalesce(cur,'~'), coalesce(ca::text,'~'), coalesce(pa::text,'~'), coalesce(del::text,'~'), absent::text,
        coalesce(gc,'~'), coalesce(gn,'~'), coalesce(pm,'~'), coalesce(mn,'~'), coalesce(cas,'~'), coalesce(ct,'~'),
        coalesce(cf,'~'), coalesce(bn,'~'), coalesce(trim_scale(ic)::text,'~'), coalesce(trim_scale(ir)::text,'~'),
        coalesce(trim_scale(ior)::text,'~'), coalesce(trim_scale(it)::text,'~')), 'UTF8')), 'hex')
    $f$;

    create table if not exists payment_transaction_state (
      tenant_id text not null, provider text not null, store_id text not null,
      source_transaction_id text not null, source_order_id text not null,
      ${COLS},
      absent_from_source boolean not null default false,
      content_sha256 text not null, valid_from timestamptz not null, last_seen_at timestamptz not null,
      last_raw_response_id bigint not null,
      primary key (tenant_id, provider, store_id, source_transaction_id)
    );
    create index if not exists payment_transaction_state_order
      on payment_transaction_state (tenant_id, provider, store_id, source_order_id);

    create table if not exists payment_transaction_version (
      id bigserial primary key,
      tenant_id text not null, provider text not null, store_id text not null,
      source_transaction_id text not null, source_order_id text not null,
      ${COLS},
      absent_from_source boolean not null default false,
      content_sha256 text not null, query_sha256 text,
      learned_at timestamptz not null default now(), raw_response_id bigint not null
    );
    create index if not exists payment_transaction_version_tx
      on payment_transaction_version (tenant_id, provider, store_id, source_transaction_id, learned_at);

    create or replace view payment_transaction_current as select * from payment_transaction_state;`);
}

// Bir siparişin o anki işlem listesini tek deyimle yazar. Çağıran tarafın açtığı işlem (transaction) içinde çalışır.
export async function writeOrderTransactions(
  db: pg.Client, scope: string[], orderId: string, rawId: string, list: any[], querySha: string | null,
): Promise<{ seen: number; newVersions: number; absent: number }> {
  const rows = [...new Map(list.map((t) => {
    const pmd = t.paymentMethodDetail, inst = pmd?.installment;
    return [t.id, {
      source_transaction_id: t.id, type: t.type, status: t.status, amount: dec(t.amount), currency_code: t.currencyCode,
      created_at: iso(t.createdAt), processed_at: iso(t.processedAt), deleted: t.deleted ?? null,
      gateway_code: t.paymentGatewayCode, gateway_name: t.paymentGatewayName, payment_method: t.paymentMethod,
      method_name: pmd?.paymentMethodName, card_association: pmd?.cardAssociation, card_type: pmd?.cardType,
      card_family: pmd?.cardFamily, bank_name: pmd?.bankName, installment_count: dec(inst?.installmentCount),
      installment_rate: dec(inst?.rate), installment_original_rate: dec(inst?.originalRate), installment_total: dec(inst?.totalPrice),
    }];
  })).values()];
  const h = (p: string) => `tx_state_hash(${p}type, ${p}status, ${p}amount, ${p}currency_code, ${p}created_at, ${p}processed_at,
    ${p}deleted, ${p}absent, ${p}gateway_code, ${p}gateway_name, ${p}payment_method, ${p}method_name, ${p}card_association,
    ${p}card_type, ${p}card_family, ${p}bank_name, ${p}installment_count, ${p}installment_rate, ${p}installment_original_rate,
    ${p}installment_total)`;
  const r = await db.query(
    `with incoming as (
       select x.*, false as absent from jsonb_to_recordset($5::jsonb) as x(source_transaction_id text, ${COLS})),
     hashed as (select i.*, ${h("i.")} as hsh from incoming i),
     changed as (
       select n.* from hashed n
       left join payment_transaction_state s on s.tenant_id = $1 and s.provider = $2 and s.store_id = $3
                                             and s.source_transaction_id = n.source_transaction_id
       where s.content_sha256 is distinct from n.hsh),
     gone as (
       update payment_transaction_state s set absent_from_source = true, valid_from = now(), last_raw_response_id = $6,
         content_sha256 = tx_state_hash(s.type, s.status, s.amount, s.currency_code, s.created_at, s.processed_at, s.deleted, true,
           s.gateway_code, s.gateway_name, s.payment_method, s.method_name, s.card_association, s.card_type, s.card_family,
           s.bank_name, s.installment_count, s.installment_rate, s.installment_original_rate, s.installment_total)
       where s.tenant_id = $1 and s.provider = $2 and s.store_id = $3 and s.source_order_id = $4 and not s.absent_from_source
         and s.source_transaction_id not in (select source_transaction_id from incoming)
       returning s.*),
     hist as (
       insert into payment_transaction_version (tenant_id, provider, store_id, source_transaction_id, source_order_id, ${NAMES},
         absent_from_source, content_sha256, query_sha256, raw_response_id)
       select $1, $2, $3, source_transaction_id, $4, ${NAMES}, false, hsh, $7, $6 from changed
       union all
       select $1, $2, $3, source_transaction_id, $4, ${NAMES}, true, content_sha256, $7, $6 from gone
       returning absent_from_source),
     upsert as (
       insert into payment_transaction_state (tenant_id, provider, store_id, source_transaction_id, source_order_id, ${NAMES},
         absent_from_source, content_sha256, valid_from, last_seen_at, last_raw_response_id)
       select $1, $2, $3, source_transaction_id, $4, ${NAMES}, false, hsh, now(), now(), $6 from changed
       on conflict (tenant_id, provider, store_id, source_transaction_id) do update set
         source_order_id = excluded.source_order_id, type = excluded.type, status = excluded.status, amount = excluded.amount,
         currency_code = excluded.currency_code, created_at = excluded.created_at, processed_at = excluded.processed_at,
         deleted = excluded.deleted, gateway_code = excluded.gateway_code, gateway_name = excluded.gateway_name,
         payment_method = excluded.payment_method, method_name = excluded.method_name, card_association = excluded.card_association,
         card_type = excluded.card_type, card_family = excluded.card_family, bank_name = excluded.bank_name,
         installment_count = excluded.installment_count, installment_rate = excluded.installment_rate,
         installment_original_rate = excluded.installment_original_rate, installment_total = excluded.installment_total,
         absent_from_source = false, content_sha256 = excluded.content_sha256, valid_from = excluded.valid_from,
         last_seen_at = excluded.last_seen_at, last_raw_response_id = excluded.last_raw_response_id
       returning 1),
     seen as (
       update payment_transaction_state s set last_seen_at = now(), last_raw_response_id = $6
       from hashed n
       where s.tenant_id = $1 and s.provider = $2 and s.store_id = $3
         and s.source_transaction_id = n.source_transaction_id and s.content_sha256 = n.hsh
       returning 1)
     select (select count(*) from hist where not absent_from_source)::int as new_versions,
            (select count(*) from hist where absent_from_source)::int as absent`,
    [...scope, orderId, JSON.stringify(rows), rawId, querySha],
  );
  return { seen: rows.length, newVersions: r.rows[0].new_versions, absent: r.rows[0].absent };
}
