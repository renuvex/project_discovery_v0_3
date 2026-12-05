-- Tam tahsilat özeti (kişisel veri ve kart numarası içermez).
-- Kurallar: yalnız güncel durum (payment_transaction_current / order_payment_reconciliation) okunur. Bütün tutarlar
-- PARA BİRİMİNE GÖRE ayrı toplanır; farklı para birimleri tek toplamda birleşmez. Kaynakta görünmeyen işlem toplamda kalır
-- ve ayrıca gösterilir; kaynağın açıkça silindi dediği işlem toplamdan çıkar ve ayrıca gösterilir (D-029).
-- Terimler (finansal sözlük): brüt tahsilat = başarılı SALE; geri ödeme = başarılı REFUND; iptal = başarılı VOID
-- (anlamı canlı örnekle doğrulanmadı, T11); net tahsilat = brüt − geri ödeme − iptal. Ürün satış geliri değildir.
-- Tutarı bilinmeyen başarılı işlem varsa o siparişin tutarları null'dur; aşağıdaki toplamlar onları içermez ve ayrıca sayılır.
\pset footer off
\echo '== Kapsam'
select (select count(*) from order_current) siparis,
       count(distinct (tenant_id, provider, store_id, source_order_id)) islemli_siparis,
       count(*) islem, count(*) filter (where deleted) silinmis, count(*) filter (where absent_from_source) kaynakta_gorunmeyen,
       (select count(*) from payment_transaction_version) toplam_surum
from payment_transaction_current;

\echo '== İşlem türü, durumu ve para birimi (güncel sürüm)'
select currency_code, type, status, count(*) islem, round(sum(amount),2) tutar,
       count(*) filter (where absent_from_source) kaynakta_gorunmeyen, count(*) filter (where deleted) silinmis
from payment_transaction_current group by 1,2,3 order by 1,4 desc;

\echo '== Taksit sayısına göre başarılı satış (para birimi bazında)'
select currency_code, coalesce(installment_count::text,'yok') taksit, count(*) islem, round(sum(amount),2) tutar
from payment_transaction_current where type='SALE' and status='SUCCESS' and not coalesce(deleted,false)
group by 1, installment_count order by 1, installment_count nulls last;

\echo '== Kart markası ve tipi (para birimi bazında)'
select currency_code, coalesce(card_association,'(boş)') marka, coalesce(card_type,'(boş)') tip, count(*) islem, round(sum(amount),2) tutar
from payment_transaction_current where type='SALE' and status='SUCCESS' and not coalesce(deleted,false)
group by 1,2,3 order by 1,4 desc;

\echo '== Banka, ilk 12 (para birimi bazında)'
select currency_code, coalesce(nullif(bank_name,''),'(boş)') banka, count(*) islem, round(sum(amount),2) tutar
from payment_transaction_current where type='SALE' and status='SUCCESS' and not coalesce(deleted,false)
group by 1,2 order by 3 desc limit 12;

\echo '== Sipariş ile tahsilat mutabakatı (tahsilat para birimi bazında, kuruşa yuvarlanmış)'
select case when durum = 'islem_yok' then '(işlem yok)' else coalesce(tahsilat_para_birimi, '(para birimi yok)') end tahsilat_para_birimi,
  count(distinct (tenant_id, provider, store_id, source_order_id)) siparis,
  count(*) filter (where islemsiz) islemsiz,
  count(*) filter (where para_birimi_farkli) para_birimi_farkli,
  count(*) filter (where tutari_bilinmeyen > 0) tutari_bilinmeyen_siparis,
  count(*) filter (where not para_birimi_farkli and round(brut,2) = round(total_final_price,2)) brut_eq_son_toplam,
  count(*) filter (where not para_birimi_farkli and round(net_tahsilat,2) = round(net_total_final_price,2)) net_eq_ikas_net,
  count(*) filter (where not islemsiz and (para_birimi_farkli or net_tahsilat is null or net_total_final_price is null or round(net_tahsilat,2) <> round(net_total_final_price,2))) uyusmayan,
  round(sum(brut),2) brut_tahsilat, round(sum(iade),2) geri_odeme, round(sum(iptal),2) iptal, round(sum(net_tahsilat),2) net_tahsilat,
  sum(gorunmeyen_islem) kaynakta_gorunmeyen_islem, round(sum(gorunmeyen_tutar),2) kaynakta_gorunmeyen_tutar
from order_payment_reconciliation group by 1 order by 2 desc;

\echo '== ikas sipariş net toplamı (sipariş para birimi bazında; yalnız karşılaştırma içindir)'
select currency_code, count(*) siparis, round(sum(net_total_final_price),2) ikas_net_toplam from order_current group by 1;
