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
import { LosslessNumber, parse as losslessParse } from "lossless-json";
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
    -- The raw response id is part of the key: observations with equal times are distinct steps of the ordering rule
    -- (T16 (2)); without it an A, B, A sequence at one time dropped the last A and history disagreed with current state.
    drop index if exists payment_transaction_version_obs;
    create unique index if not exists payment_transaction_version_obs_raw
      on payment_transaction_version (tenant_id, provider, store_id, source_transaction_id, learned_at, raw_response_id,
                                      content_sha256);

    create or replace view payment_transaction_current as select * from payment_transaction_state;
    -- Geç gözlem kontrolü ve yeniden kurulum siparişin ham gözlemlerini arar: sipariş kimliği için dizin.
    create index if not exists raw_provider_response_order
      on raw_provider_response (tenant_id, provider, store_id, query_name, (variables->>'orderId'));

    -- Sipariş ↔ tahsilat mutabakatı TEK fonksiyonda tanımlanır; hem güncel görünüm hem altın referans (golden-check.ts) bunu
    -- kullanır, böylece iki kontrolün kuralı ayrışamaz. Kesit: o ana kadar ÖĞRENİLMİŞ (learned_at) sürümler.
    -- Kurallar: sipariş × TAHSİLAT PARA BİRİMİ başına bir satır; farklı para birimleri aynı toplamda birleşmez.
    -- durum: 'islem_yok' (hiç tahsilat kaydı yok) | 'ayni_para_birimi' | 'farkli_para_birimi' (yalnız ayrı satırda sayılır).
    -- Kaynakta görünmeyen işlem toplamda kalır ve ayrıca sayılır; kaynağın silindi dediği işlem toplamdan çıkar (D-029).
    -- Başarılı ama tutarı bilinmeyen işlem varsa o satırın tutarları null'dur (sıfır sayılmaz) ve ayrıca sayılır.
    do $$ begin
      if exists (select 1 from information_schema.tables where table_name = 'order_version') then
        drop view if exists order_payment_reconciliation;
        drop function if exists reconciliation_asof(timestamptz); -- dönüş sütunları değişebilir; türetilmiştir
        execute $v$
          create function reconciliation_asof(cut timestamptz)
          returns table (tenant_id text, provider text, store_id text, source_order_id text, siparis_para_birimi text,
            tahsilat_para_birimi text, durum text, total_final_price numeric, net_total_final_price numeric,
            brut numeric, iade numeric, iptal numeric, net_tahsilat numeric,
            tutari_bilinmeyen bigint, gorunmeyen_islem bigint, gorunmeyen_tutar numeric, silinmis_islem bigint)
          language sql stable as $f$
            with o as (
              select distinct on (ov.tenant_id, ov.provider, ov.store_id, ov.source_order_id) ov.*
              from order_version ov where ov.learned_at <= cut
              order by ov.tenant_id, ov.provider, ov.store_id, ov.source_order_id, ov.source_updated_at desc nulls last, ov.learned_at desc),
            v as (
              select distinct on (pv.tenant_id, pv.provider, pv.store_id, pv.source_transaction_id) pv.*
              from payment_transaction_version pv where pv.learned_at <= cut
              order by pv.tenant_id, pv.provider, pv.store_id, pv.source_transaction_id, pv.learned_at desc, pv.raw_response_id desc, pv.id desc),
            t as (
              select v.tenant_id, v.provider, v.store_id, v.source_order_id, v.currency_code,
                coalesce(sum(v.amount) filter (where v.type = 'SALE'   and v.status = 'SUCCESS' and not coalesce(v.deleted, false)), 0) as brut,
                coalesce(sum(v.amount) filter (where v.type = 'REFUND' and v.status = 'SUCCESS' and not coalesce(v.deleted, false)), 0) as iade,
                coalesce(sum(v.amount) filter (where v.type = 'VOID'   and v.status = 'SUCCESS' and not coalesce(v.deleted, false)), 0) as iptal,
                count(*) filter (where v.absent_from_source) as gorunmeyen_islem,
                coalesce(sum(v.amount) filter (where v.absent_from_source and v.type = 'SALE' and v.status = 'SUCCESS' and not coalesce(v.deleted, false)), 0) as gorunmeyen_tutar, -- yalnız brüt satış
                count(*) filter (where coalesce(v.deleted, false)) as silinmis_islem,
                count(*) filter (where v.status = 'SUCCESS' and v.amount is null and not coalesce(v.deleted, false)) as tutari_bilinmeyen
              from v group by 1, 2, 3, 4, 5)
            select o.tenant_id, o.provider, o.store_id, o.source_order_id, o.currency_code, t.currency_code,
                   case when t.source_order_id is null then 'islem_yok'
                        when t.currency_code is distinct from o.currency_code then 'farkli_para_birimi'
                        else 'ayni_para_birimi' end,
                   o.total_final_price, o.net_total_final_price,
                   case when t.tutari_bilinmeyen > 0 then null else t.brut end,
                   case when t.tutari_bilinmeyen > 0 then null else t.iade end,
                   case when t.tutari_bilinmeyen > 0 then null else t.iptal end,
                   case when t.tutari_bilinmeyen > 0 then null else t.brut - t.iade - t.iptal end,
                   t.tutari_bilinmeyen, t.gorunmeyen_islem, t.gorunmeyen_tutar, t.silinmis_islem
            from o left join t on t.tenant_id = o.tenant_id and t.provider = o.provider and t.store_id = o.store_id
                              and t.source_order_id = o.source_order_id
          $f$;
          create view order_payment_reconciliation as
          select r.*, (r.durum = 'islem_yok') as islemsiz, (r.durum = 'farkli_para_birimi') as para_birimi_farkli
          from reconciliation_asof('infinity') r;
        $v$;
      end if;
    end $$;`);
}

// Bir siparişin bir gözlemdeki işlem listesini tek deyimle yazar. Çağıran tarafın açtığı işlem (transaction) içinde çalışır.
// list null/undefined olamaz: "liste yok" ile "geçerli boş liste" ayrı şeylerdir; null'ı çağıran ele alır.
export async function writeOrderTransactions(
  db: pg.Client, scope: string[], orderId: string, raw: { id: string; observedAt: Date | string }, list: any[],
  opts: { querySha: string | null; reprocessed: boolean; noRebuild?: boolean },
): Promise<{ seen: number; newVersions: number; absent: number; late: number }> {
  if (!Array.isArray(list)) throw new Error("İşlem listesi dizi değil; kaynakta yok işaretlemesi yapılmadı");
  // Geç gelen gözlem: bu siparişin bu andan DAHA YENİ bir ham gözlemi zaten varsa, sipariş geçmişi kendi ham gözlemlerinden
  // zaman sırasıyla yeniden kurulur. (Geç gözlemi tek başına yamamak, ör. işlem bilinmeden gelmiş bir "kaynakta yok"
  // gözlemini kaçırabiliyordu; özellik tabanlı testte bulundu.) Ham gözlemi olmayan doğrudan çağrılarda aşağıdaki yol kullanılır.
  // Aynı siparişe paralel yazan işçiler sıraya girer (işlem sonuna kadar tutulan kilit).
  await db.query(`select pg_advisory_xact_lock(hashtextextended($1, 0))`, [[...scope, "tx-order", orderId].join("|")]);
  if (!opts.noRebuild) {
    const newer = await db.query(
      `select 1 from raw_observation o join raw_provider_response r on r.id = o.raw_response_id
       where r.tenant_id = $1 and r.provider = $2 and r.store_id = $3 and r.query_name = 'listOrderTransactions'
         and r.variables->>'orderId' = $4 and (o.observed_at, r.id) > ($5::timestamptz, $6::bigint) limit 1`,
      [...scope, orderId, raw.observedAt, /^\d+$/.test(String(raw.id)) ? raw.id : "0"]);
    // Yeniden kurulum yalnız GÜVENLİYSE yapılır: bu gözlemin kendisi ham kayıtta olmalı ve siparişin bütün geçmiş satırları
    // ham gözlemlerden yeniden üretilebilmeli. Aksi hâlde (ham kaydı olmayan eski/doğrudan satır) silme yapılmaz.
    const safe = newer.rowCount ? await db.query(
      `select exists (select 1 from raw_observation where raw_response_id = $5::bigint and observed_at = $6::timestamptz) as self_ok,
              not exists (select 1 from payment_transaction_version v
                          where v.tenant_id = $1 and v.provider = $2 and v.store_id = $3 and v.source_order_id = $4
                            and not exists (
                              select 1 from raw_observation o join raw_provider_response r on r.id = o.raw_response_id
                              where o.raw_response_id = v.raw_response_id and o.observed_at = v.learned_at
                                and r.query_name = 'listOrderTransactions' and r.variables->>'orderId' = $4)) as hist_ok`,
      [...scope, orderId, /^\d+$/.test(String(raw.id)) ? raw.id : "0", raw.observedAt]) : null;
    if (safe && safe.rows[0].self_ok && safe.rows[0].hist_ok) {
      const before = Number((await db.query(`select count(*) n from payment_transaction_version
        where tenant_id = $1 and provider = $2 and store_id = $3 and source_order_id = $4`, [...scope, orderId])).rows[0].n);
      await rebuildOrderFromRaw(db, scope, orderId);
      const after = Number((await db.query(`select count(*) n from payment_transaction_version
        where tenant_id = $1 and provider = $2 and store_id = $3 and source_order_id = $4`, [...scope, orderId])).rows[0].n);
      return { seen: list.length, newVersions: Math.max(after - before, 0), absent: 0, late: 1 };
    }
  }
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
  // Ordering rule (T16 (2), IP-2 f): observations are ordered by (observation time, raw response id); equal times are
  // broken by the raw response id in this live path, in rebuildOrderFromRaw and in reconciliation_asof alike.
  // $1-3 kapsam, $4 sipariş, $5 satırlar, $6 ham kayıt, $7 sorgu özeti, $8 gözlem anı, $9 yeniden kurulum anı, $10 kural sürümü
  const SCOPE = (a: string) => `${a}.tenant_id = $1 and ${a}.provider = $2 and ${a}.store_id = $3`;
  const r = await db.query(
    `with incoming as (
       select x.* from jsonb_to_recordset($5::jsonb) as x(source_transaction_id text, ${COLS})),
     hashed as (select i.*, ${hashOf("i.", "false")} as hsh from incoming i),
     cmp as (
       select n.*, s.content_sha256 as cur_h, s.observed_at as cur_obs, s.last_raw_response_id as cur_raw from hashed n
       left join payment_transaction_state s on ${SCOPE("s")} and s.source_transaction_id = n.source_transaction_id),
     -- Bu siparişin işlemleri için gözlem anında (obs) GEÇERLİ olan geçmiş satırı (deyim başındaki anlık görüntü).
     eff as (
       select distinct on (v.source_transaction_id) v.* from payment_transaction_version v
       where ${SCOPE("v")} and v.source_order_id = $4 and (v.learned_at, v.raw_response_id) <= ($8::timestamptz, $6::bigint)
       order by v.source_transaction_id, v.learned_at desc, v.raw_response_id desc, v.id desc),
     -- Bu siparişin obs'tan SONRAKİ ilk gözlemi (ham gözlem kaydından).
     nxt as (
       select o.observed_at as t, r.id as raw_id from raw_observation o join raw_provider_response r on r.id = o.raw_response_id
       where ${SCOPE("r")} and r.query_name = 'listOrderTransactions' and r.variables->>'orderId' = $4
         and (o.observed_at, r.id) > ($8::timestamptz, $6::bigint)
       order by o.observed_at, r.id limit 1),
     -- Yeni (veya aynı anlı) gözlem: güncel duruma göre karşılaştırılır.
     changed as (select * from cmp where cur_h is distinct from hsh
       and (cur_obs is null or (cur_obs, cur_raw) <= ($8::timestamptz, $6::bigint))),
     -- Geç gelen gözlem (güncel durumdan eski): KENDİ ZAMANINDA geçerli olan değerle karşılaştırılır; farklıysa geçmişe yazılır,
     -- güncel durum değişmez.
     late as (
       select c.* from cmp c left join eff e on e.source_transaction_id = c.source_transaction_id
       where (c.cur_obs, c.cur_raw) > ($8::timestamptz, $6::bigint) and e.content_sha256 is distinct from c.hsh),
     -- Geç gelen gözlemde hiç bulunmayan, o anda geçerli (kaynakta görünen) işlem: o an için "kaynakta yok" satırı.
     late_gone as (
       select e.* from eff e join payment_transaction_state s on ${SCOPE("s")} and s.source_transaction_id = e.source_transaction_id
       where (s.observed_at, s.last_raw_response_id) > ($8::timestamptz, $6::bigint) and not e.absent_from_source
         and e.source_transaction_id not in (select source_transaction_id from incoming)),
     -- Geç satırın geçerliliği bir sonraki gözleme kadardır: aradaki değişmemiş gözlemler geçmişe satır yazmadığı için,
     -- (obs, sonraki gözlem] aralığında geçmiş satırı yoksa önceki geçerli değer sonraki gözlem anında yeniden yazılır.
     -- Böylece "t anında değer neydi?" sorusu geç gelen gözlem yüzünden sonraki anlar için yanlış cevap vermez.
     reassert as (
       select e.*, coalesce((select t from nxt), s.observed_at) as at,
              coalesce((select raw_id from nxt), s.last_raw_response_id) as at_raw
       from eff e join payment_transaction_state s on ${SCOPE("s")} and s.source_transaction_id = e.source_transaction_id
       where e.source_transaction_id in (select source_transaction_id from late union select source_transaction_id from late_gone)
         and not exists (
           select 1 from payment_transaction_version v2
           where ${SCOPE("v2")} and v2.source_transaction_id = e.source_transaction_id
             and (v2.learned_at, v2.raw_response_id) > ($8::timestamptz, $6::bigint)
             and (v2.learned_at, v2.raw_response_id) <= (coalesce((select t from nxt), s.observed_at),
                                                         coalesce((select raw_id from nxt), s.last_raw_response_id)))),
     gone as (
       update payment_transaction_state s set absent_from_source = true, valid_from = $8::timestamptz, observed_at = $8::timestamptz,
         last_raw_response_id = $6::bigint, content_sha256 = ${hashOf("s.", "true")}
       where ${SCOPE("s")} and s.source_order_id = $4 and not s.absent_from_source
         and (s.observed_at, s.last_raw_response_id) <= ($8::timestamptz, $6::bigint)
         and s.source_transaction_id not in (select source_transaction_id from incoming)
       returning s.*),
     hist as (
       insert into payment_transaction_version (tenant_id, provider, store_id, source_transaction_id, source_order_id, ${NAMES},
         absent_from_source, content_sha256, query_sha256, learned_at, reprocessed_at, norm_version, raw_response_id)
       select $1, $2, $3, source_transaction_id, $4, ${NAMES}, false, hsh, $7::text, $8::timestamptz, $9::timestamptz, $10::text, $6::bigint from changed
       union all
       select $1, $2, $3, source_transaction_id, $4, ${NAMES}, false, hsh, $7::text, $8::timestamptz, $9::timestamptz, $10::text, $6::bigint from late
       union all
       select $1, $2, $3, source_transaction_id, $4, ${NAMES}, true, ${hashOf("", "true")}, $7::text, $8::timestamptz, $9::timestamptz, $10::text, $6::bigint from late_gone
       union all
       select $1, $2, $3, source_transaction_id, $4, ${NAMES}, absent_from_source, content_sha256, query_sha256, at, $9::timestamptz, $10::text, at_raw from reassert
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
       where (payment_transaction_state.observed_at, payment_transaction_state.last_raw_response_id)
             <= (excluded.observed_at, excluded.last_raw_response_id)
       returning 1),
     seen as (
       update payment_transaction_state s set last_seen_at = $8::timestamptz, observed_at = $8::timestamptz, last_raw_response_id = $6::bigint
       from hashed n
       where ${SCOPE("s")} and s.source_transaction_id = n.source_transaction_id and s.content_sha256 = n.hsh
         and (s.observed_at, s.last_raw_response_id) <= ($8::timestamptz, $6::bigint)
       returning 1)
     select (select count(*) from changed)::int as new_versions, (select count(*) from gone)::int as absent,
            ((select count(*) from late) + (select count(*) from late_gone))::int as late`,
    [...scope, orderId, JSON.stringify(rows), raw.id, opts.querySha, raw.observedAt,
     opts.reprocessed ? new Date() : null, NORM_VERSION],
  );
  return { seen: rows.length, newVersions: r.rows[0].new_versions, absent: r.rows[0].absent, late: r.rows[0].late };
}

/** Bir siparişin tahsilat geçmişini ve güncel durumunu yalnız kendi HAM gözlemlerinden, zaman sırasıyla yeniden kurar.
 *  Türetilmiş satırlar silinip yeniden yazılır (ham veri değişmez); öğrenme anları orijinal gözlem anlarıdır. */
export async function rebuildOrderFromRaw(db: pg.Client, scope: string[], orderId: string): Promise<{ observations: number; versions: number }> {
  await db.query(`delete from payment_transaction_version where tenant_id = $1 and provider = $2 and store_id = $3 and source_order_id = $4`,
    [...scope, orderId]);
  await db.query(`delete from payment_transaction_state where tenant_id = $1 and provider = $2 and store_id = $3 and source_order_id = $4`,
    [...scope, orderId]);
  const { rows } = await db.query(
    `select r.id, r.body, r.query_sha256, o.observed_at::text as observed_at
     from raw_observation o join raw_provider_response r on r.id = o.raw_response_id
     where r.tenant_id = $1 and r.provider = $2 and r.store_id = $3 and r.query_name = 'listOrderTransactions'
       and r.variables->>'orderId' = $4
     order by o.observed_at, r.id`, [...scope, orderId]);
  let versions = 0;
  for (const r of rows) {
    const list = (losslessParse(r.body) as { data?: { listOrderTransactions?: any[] | null } }).data?.listOrderTransactions;
    if (!Array.isArray(list)) continue; // liste yok: kaybolma sayılmaz
    const w = await writeOrderTransactions(db, scope, orderId, { id: r.id, observedAt: r.observed_at }, list,
      { querySha: r.query_sha256, reprocessed: true, noRebuild: true });
    versions += w.newVersions + w.absent;
  }
  return { observations: rows.length, versions };
}
