-- Tam tahsilat özeti (kişisel veri ve kart numarası içermez).
-- Kurallar: yalnız payment_transaction_current (her işlemin SON sürümü) okunur; silinmiş (deleted) ve kaynakta artık
-- dönmeyen (absent_from_source) işlemler toplamlara girmez. Eşleşme tenant + sağlayıcı + mağaza + kaynak kimliğiyle yapılır,
-- toplamlar para birimine göre ayrılır. Terimler (D-029, çoklu kaynak §4 finansal sözlük):
--   brüt tahsilat = başarılı SALE; geri ödeme = başarılı REFUND; iptal = başarılı VOID (anlamı canlı örnekle doğrulanmadı);
--   net tahsilat = brüt tahsilat − geri ödeme − iptal. Bu, ürün satış geliri veya muhasebesel gelir değildir.
\pset footer off
\echo '== Kapsam'
select (select count(*) from order_current) siparis,
       count(distinct (tenant_id, provider, store_id, source_order_id)) islemli_siparis,
       count(*) islem, count(*) filter (where deleted) silinmis, count(*) filter (where absent_from_source) kaynakta_yok,
       (select count(*) from payment_transaction_version) toplam_surum
from payment_transaction_current;

\echo '== İşlem türü, durumu ve para birimi (güncel sürüm)'
select currency_code, type, status, count(*) islem, round(sum(amount),2) tutar
from payment_transaction_current where not coalesce(deleted,false) and not absent_from_source
group by 1,2,3 order by 1,4 desc;

\echo '== Taksit sayısına göre başarılı satış'
select currency_code, coalesce(installment_count::text,'yok') taksit, count(*) islem, round(sum(amount),2) tutar
from payment_transaction_current where type='SALE' and status='SUCCESS' and not coalesce(deleted,false) and not absent_from_source
group by 1, installment_count order by 1, installment_count nulls last;

\echo '== Kart markası ve tipi'
select coalesce(card_association,'(boş)') marka, coalesce(card_type,'(boş)') tip, count(*) islem, round(sum(amount),2) tutar
from payment_transaction_current where type='SALE' and status='SUCCESS' and not coalesce(deleted,false) and not absent_from_source
group by 1,2 order by 3 desc;

\echo '== Banka (ilk 12) ve doluluk'
select coalesce(nullif(bank_name,''),'(boş)') banka, count(*) islem, round(sum(amount),2) tutar
from payment_transaction_current where type='SALE' and status='SUCCESS' and not coalesce(deleted,false) and not absent_from_source
group by 1 order by 2 desc limit 12;

\echo '== Sipariş ile tahsilat mutabakatı (para birimi bazında, kuruşa yuvarlanmış)'
with t as (
  select tenant_id, provider, store_id, source_order_id, currency_code,
    coalesce(sum(amount) filter (where type='SALE'   and status='SUCCESS'),0) brut,
    coalesce(sum(amount) filter (where type='REFUND' and status='SUCCESS'),0) iade,
    coalesce(sum(amount) filter (where type='VOID'   and status='SUCCESS'),0) iptal
  from payment_transaction_current where not coalesce(deleted,false) and not absent_from_source
  group by 1,2,3,4,5)
select o.currency_code, count(*) siparis,
  count(*) filter (where t.source_order_id is null) islemsiz,
  count(*) filter (where t.currency_code is not null and t.currency_code <> o.currency_code) para_birimi_farkli,
  count(*) filter (where round(t.brut,2) = round(o.total_final_price,2)) brut_eq_son_toplam,
  count(*) filter (where round(t.brut - t.iade - t.iptal,2) = round(o.net_total_final_price,2)) net_eq_ikas_net,
  count(*) filter (where round(t.brut - t.iade - t.iptal,2) <> round(o.net_total_final_price,2)) uyusmayan,
  round(sum(t.brut),2) brut_tahsilat, round(sum(t.iade),2) geri_odeme, round(sum(t.iptal),2) iptal,
  round(sum(t.brut - t.iade - t.iptal),2) net_tahsilat, round(sum(o.net_total_final_price),2) ikas_net_toplam
from order_current o
left join t on t.tenant_id = o.tenant_id and t.provider = o.provider and t.store_id = o.store_id
           and t.source_order_id = o.source_order_id and t.currency_code = o.currency_code
group by o.currency_code order by 2 desc;
