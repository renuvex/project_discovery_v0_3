// Tahsilat işlemlerinin sürümlü saklanması (mimari deneme).
//
// Bir işlem kimliği zaman içinde durum, tutar veya alan değiştirebilir (ikas şeması: PENDING/AUTHORIZED/SUCCESS/FAILED/CANCELLED;
// türler SALE/REFUND/VOID) ya da kaynakta artık dönmeyebilir. Yapı:
// - payment_transaction_state: her işlem için TEK satır (güncel durum). Toplamlar buradan alınır; aynı işlemin eski
//   sürümleri iki kez sayılmaz.
// - payment_transaction_version: durum değiştiğinde eklenen geçmiş satırları. learned_at = verinin kaynaktan GÖZLENDİĞİ an
//   (yeniden kurulumda da orijinal gözlem anı korunur); reprocessed_at = yeniden kurulum anı; norm_version = kural sürümü.
// - Sıra koruması: güncel durum yalnız aynı veya DAHA YENİ bir gözlemle değişir. Eski bir gözlem geç işlenirse
//   (paralel işçi, yeniden kurulum) geçmişe yazılır ama güncel durumu geriye döndürmez.
// - Kaynakta artık dönmeyen işlem toplamdan DÜŞÜLMEZ; "kaynakta görünmüyor" diye işaretlenir ve veri sağlığında gösterilir
//   (görünmez olmak iade veya iptal demek değildir; D-029). Liste null gelirse hiçbir işlem işaretlenmez (çağıran durdurur).
// - İçerik özeti kanonik sürüm 2'dir (canon_hash_v2): saat dilimi, ayırıcı ve boş değer farkından etkilenmez.
import pg from "pg";
import { LosslessNumber } from "lossless-json";
import { NORM_VERSION } from "./db.ts";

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
const hashOf = (p: string, absent: string) => `tx_state_hash(${p}type, ${p}status, ${p}amount, ${p}currency_code, ${p}created_at,
  ${p}processed_at, ${p}deleted, ${absent}, ${p}gateway_code, ${p}gateway_name, ${p}payment_method, ${p}method_name,
  ${p}card_association, ${p}card_type, ${p}card_family, ${p}bank_name, ${p}installment_count, ${p}installment_rate,
  ${p}installment_original_rate, ${p}installment_total)`;

export async function ensureTxSchema(db: pg.Client) {
  await db.query(`
    -- İlk yapı (benzersizlik: işlem + durum + tutar) _legacy; gözlem zamanı olmayan ikinci yapı _v1 adıyla saklanır.
    -- Hiçbiri silinmez; yeni yapı ham yanıtlardan yeniden kurulur (reprocess-transactions.ts).
    do $$ begin
      if exists (select 1 from information_schema.tables where table_name = 'payment_transaction_version')
         and not exists (select 1 from information_schema.columns
                         where table_name = 'payment_transaction_version' and column_name = 'content_sha256') then
        alter table payment_transaction_version rename to payment_transaction_version_legacy;
      end if;
      if exists (select 1 from information_schema.tables where table_name = 'payment_transaction_state')
         and not exists (select 1 from information_schema.columns
                         where table_name = 'payment_transaction_state' and column_name = 'observed_at') then
        drop view if exists payment_transaction_current;
        alter table payment_transaction_state rename to payment_transaction_state_v1;
        alter table payment_transaction_version rename to payment_transaction_version_v1;
        alter index if exists payment_transaction_state_order rename to payment_transaction_state_v1_order;
        alter index if exists payment_transaction_version_tx rename to payment_transaction_version_v1_tx;
      end if;
    end $$;

    create or replace function tx_state_hash(t text, s text, amt numeric, cur text, ca timestamptz, pa timestamptz, del boolean,
      absent boolean, gc text, gn text, pm text, mn text, cas text, ct text, cf text, bn text,
      ic numeric, ir numeric, ior numeric, it numeric)
    returns text language sql immutable as $f$
      select canon_hash_v2(jsonb_build_array('tx', canon_txt(t), canon_txt(s), canon_num(amt), canon_txt(cur), canon_ts(ca),
        canon_ts(pa), del, absent, canon_txt(gc), canon_txt(gn), canon_txt(pm), canon_txt(mn), canon_txt(cas), canon_txt(ct),
        canon_txt(cf), canon_txt(bn), canon_num(ic), canon_num(ir), canon_num(ior), canon_num(it)))
    $f$;

    create table if not exists payment_transaction_state (
      tenant_id text not null, provider text not null, store_id text not null,
      source_transaction_id text not null, source_order_id text not null,
      ${COLS},
      absent_from_source boolean not null default false,
      content_sha256 text not null, valid_from timestamptz not null, last_seen_at timestamptz not null,
      last_raw_response_id bigint not null,
      observed_at timestamptz not null,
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
      learned_at timestamptz not null, reprocessed_at timestamptz, norm_version text not null,
      raw_response_id bigint not null
    );
    -- Aynı gözlemin aynı içeriği bir kez yazılır: yeniden kurulumu tekrar çalıştırmak geçmişi çoğaltmaz.
    create unique index if not exists payment_transaction_version_obs
      on payment_transaction_version (tenant_id, provider, store_id, source_transaction_id, learned_at, content_sha256);

    create or replace view payment_transaction_current as select * from payment_transaction_state;

    -- Sipariş ↔ tahsilat mutabakatı: sipariş × TAHSİLAT PARA BİRİMİ başına bir satır. Farklı para birimleri asla aynı
    -- toplamda birleşmez; siparişin para biriminden farklı tahsilat ayrıca işaretlenir. Kaynakta görünmeyen işlem toplamda
    -- kalır ve ayrıca sayılır (D-029); kaynağın açıkça "silindi" dediği işlem toplamdan çıkar ve ayrıca sayılır.
    do $$ begin
      if exists (select 1 from information_schema.views where table_name = 'order_current') then
        -- Sütun eklenince "create or replace" var olan görünümü değiştiremez; görünüm türetilmiştir, silinip yeniden kurulur.
        drop view if exists order_payment_reconciliation;
        execute $v$
          create view order_payment_reconciliation as
          with t as (
            select tenant_id, provider, store_id, source_order_id, currency_code,
              coalesce(sum(amount) filter (where type = 'SALE'   and status = 'SUCCESS' and not coalesce(deleted, false)), 0) as brut,
              coalesce(sum(amount) filter (where type = 'REFUND' and status = 'SUCCESS' and not coalesce(deleted, false)), 0) as iade,
              coalesce(sum(amount) filter (where type = 'VOID'   and status = 'SUCCESS' and not coalesce(deleted, false)), 0) as iptal,
              count(*) filter (where absent_from_source) as gorunmeyen_islem,
              coalesce(sum(amount) filter (where absent_from_source and status = 'SUCCESS'), 0) as gorunmeyen_tutar,
              count(*) filter (where coalesce(deleted, false)) as silinmis_islem,
              -- Başarılı ama tutarı bilinmeyen işlem sıfır sayılmaz: varsa net tahsilat "bilinmiyor" (null) olur.
              count(*) filter (where status = 'SUCCESS' and amount is null and not coalesce(deleted, false)) as tutari_bilinmeyen
            from payment_transaction_state group by 1, 2, 3, 4, 5)
          select o.tenant_id, o.provider, o.store_id, o.source_order_id, o.currency_code as siparis_para_birimi,
                 t.currency_code as tahsilat_para_birimi, (t.source_order_id is null) as islemsiz,
                 (t.currency_code is not null and t.currency_code <> o.currency_code) as para_birimi_farkli,
                 o.total_final_price, o.net_total_final_price,
                 case when t.tutari_bilinmeyen > 0 then null else t.brut end as brut,
                 case when t.tutari_bilinmeyen > 0 then null else t.iade end as iade,
                 case when t.tutari_bilinmeyen > 0 then null else t.iptal end as iptal,
                 case when t.tutari_bilinmeyen > 0 then null else t.brut - t.iade - t.iptal end as net_tahsilat,
                 t.tutari_bilinmeyen, t.gorunmeyen_islem, t.gorunmeyen_tutar, t.silinmis_islem
          from order_current o
          left join t on t.tenant_id = o.tenant_id and t.provider = o.provider and t.store_id = o.store_id
                     and t.source_order_id = o.source_order_id
        $v$;
      end if;
    end $$;`);
}

// Bir siparişin bir gözlemdeki işlem listesini tek deyimle yazar. Çağıran tarafın açtığı işlem (transaction) içinde çalışır.
// list null/undefined olamaz: "liste yok" ile "geçerli boş liste" ayrı şeylerdir; null'ı çağıran ele alır.
export async function writeOrderTransactions(
  db: pg.Client, scope: string[], orderId: string, raw: { id: string; observedAt: Date | string }, list: any[],
  opts: { querySha: string | null; reprocessed: boolean },
): Promise<{ seen: number; newVersions: number; absent: number; late: number }> {
  if (!Array.isArray(list)) throw new Error("İşlem listesi dizi değil; kaynakta yok işaretlemesi yapılmadı");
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
  // $1-3 kapsam, $4 sipariş, $5 satırlar, $6 ham kayıt, $7 sorgu özeti, $8 gözlem anı, $9 yeniden kurulum anı, $10 kural sürümü
  const r = await db.query(
    `with incoming as (
       select x.* from jsonb_to_recordset($5::jsonb) as x(source_transaction_id text, ${COLS})),
     hashed as (select i.*, ${hashOf("i.", "false")} as hsh from incoming i),
     cmp as (
       select n.*, s.content_sha256 as cur_h, s.observed_at as cur_obs from hashed n
       left join payment_transaction_state s on s.tenant_id = $1 and s.provider = $2 and s.store_id = $3
                                             and s.source_transaction_id = n.source_transaction_id),
     changed as (select * from cmp where cur_h is distinct from hsh and (cur_obs is null or cur_obs <= $8::timestamptz)),
     -- Geç gelen (güncel durumdan eski) gözlem: yalnız KENDİ ZAMANINDAKİ duruma göre bir değişiklikse geçmişe yazılır.
     -- (Son duruma göre karşılaştırmak, o an değişmemiş bir değeri tekrar işlemede yeni satır sanıyordu.)
     late as (
       select c.* from cmp c
       where c.cur_h is distinct from c.hsh and c.cur_obs > $8::timestamptz
         and coalesce((select v.content_sha256 from payment_transaction_version v
                       where v.tenant_id = $1 and v.provider = $2 and v.store_id = $3
                         and v.source_transaction_id = c.source_transaction_id and v.learned_at <= $8::timestamptz
                       order by v.learned_at desc, v.id desc limit 1), '') <> c.hsh),
     gone as (
       update payment_transaction_state s set absent_from_source = true, valid_from = $8::timestamptz, observed_at = $8::timestamptz,
         last_raw_response_id = $6::bigint, content_sha256 = ${hashOf("s.", "true")}
       where s.tenant_id = $1 and s.provider = $2 and s.store_id = $3 and s.source_order_id = $4 and not s.absent_from_source
         and s.observed_at <= $8::timestamptz
         and s.source_transaction_id not in (select source_transaction_id from incoming)
       returning s.*),
     hist as (
       insert into payment_transaction_version (tenant_id, provider, store_id, source_transaction_id, source_order_id, ${NAMES},
         absent_from_source, content_sha256, query_sha256, learned_at, reprocessed_at, norm_version, raw_response_id)
       select $1, $2, $3, source_transaction_id, $4, ${NAMES}, false, hsh, $7::text, $8::timestamptz, $9::timestamptz, $10::text, $6::bigint from changed
       union all
       select $1, $2, $3, source_transaction_id, $4, ${NAMES}, false, hsh, $7::text, $8::timestamptz, $9::timestamptz, $10::text, $6::bigint from late
       union all
       select $1, $2, $3, source_transaction_id, $4, ${NAMES}, true, content_sha256, $7::text, $8::timestamptz, $9::timestamptz, $10::text, $6::bigint from gone
       on conflict do nothing
       returning absent_from_source),
     upsert as (
       insert into payment_transaction_state (tenant_id, provider, store_id, source_transaction_id, source_order_id, ${NAMES},
         absent_from_source, content_sha256, valid_from, last_seen_at, last_raw_response_id, observed_at)
       select $1, $2, $3, source_transaction_id, $4, ${NAMES}, false, hsh, $8::timestamptz, $8::timestamptz, $6::bigint, $8::timestamptz from changed
       on conflict (tenant_id, provider, store_id, source_transaction_id) do update set
         source_order_id = excluded.source_order_id, type = excluded.type, status = excluded.status, amount = excluded.amount,
         currency_code = excluded.currency_code, created_at = excluded.created_at, processed_at = excluded.processed_at,
         deleted = excluded.deleted, gateway_code = excluded.gateway_code, gateway_name = excluded.gateway_name,
         payment_method = excluded.payment_method, method_name = excluded.method_name, card_association = excluded.card_association,
         card_type = excluded.card_type, card_family = excluded.card_family, bank_name = excluded.bank_name,
         installment_count = excluded.installment_count, installment_rate = excluded.installment_rate,
         installment_original_rate = excluded.installment_original_rate, installment_total = excluded.installment_total,
         absent_from_source = false, content_sha256 = excluded.content_sha256, valid_from = excluded.valid_from,
         last_seen_at = excluded.last_seen_at, last_raw_response_id = excluded.last_raw_response_id, observed_at = excluded.observed_at
       where payment_transaction_state.observed_at <= excluded.observed_at
       returning 1),
     seen as (
       update payment_transaction_state s set last_seen_at = $8::timestamptz, observed_at = $8::timestamptz, last_raw_response_id = $6::bigint
       from hashed n
       where s.tenant_id = $1 and s.provider = $2 and s.store_id = $3
         and s.source_transaction_id = n.source_transaction_id and s.content_sha256 = n.hsh and s.observed_at <= $8::timestamptz
       returning 1)
     select (select count(*) from changed)::int as new_versions, (select count(*) from gone)::int as absent,
            (select count(*) from late)::int as late`,
    [...scope, orderId, JSON.stringify(rows), raw.id, opts.querySha, raw.observedAt,
     opts.reprocessed ? new Date() : null, NORM_VERSION],
  );
  return { seen: rows.length, newVersions: r.rows[0].new_versions, absent: r.rows[0].absent, late: r.rows[0].late };
}
