-- Tam tahsilat özeti (kişisel veri ve kart numarası içermez).
\pset footer off
\echo '== Kapsam'
select (select count(*) from order_current) siparis,
       count(distinct source_order_id) islemli_siparis, count(*) islem from payment_transaction_version;

\echo '== İşlem türü ve durumu'
select type, status, count(*) islem, round(sum(amount),2) tutar from payment_transaction_version group by 1,2 order by 3 desc;

\echo '== Taksit sayısına göre başarılı satış'
select coalesce(installment_count::text,'yok') taksit, count(*) islem, round(sum(amount),2) tutar
from payment_transaction_version where type='SALE' and status='SUCCESS' group by installment_count order by installment_count nulls last;

\echo '== Kart markası ve tipi'
select coalesce(card_association,'(boş)') marka, coalesce(card_type,'(boş)') tip, count(*) islem, round(sum(amount),2) tutar
from payment_transaction_version where type='SALE' and status='SUCCESS' group by 1,2 order by 3 desc;

\echo '== Banka (ilk 12) ve doluluk'
select coalesce(bank_name,'(boş)') banka, count(*) islem, round(sum(amount),2) tutar
from payment_transaction_version where type='SALE' and status='SUCCESS' group by 1 order by 2 desc limit 12;

\echo '== Sipariş ile tahsilat mutabakatı (kuruşa yuvarlanmış)'
with o as (select * from order_current),
t as (select source_order_id,
        round(coalesce(sum(amount) filter (where type='SALE' and status='SUCCESS'),0),2) sale,
        round(coalesce(sum(amount) filter (where type='REFUND' and status='SUCCESS'),0),2) refund
      from payment_transaction_version group by 1)
select count(*) siparis,
  count(*) filter (where t.source_order_id is null) islemsiz,
  count(*) filter (where t.sale = round(o.total_final_price,2)) tahsilat_eq_son_toplam,
  count(*) filter (where t.sale - t.refund = round(o.net_total_final_price,2)) tahsilat_eksi_iade_eq_net,
  count(*) filter (where t.sale - t.refund <> round(o.net_total_final_price,2)) uyusmayan,
  round(sum(t.sale),2) toplam_tahsilat, round(sum(t.refund),2) toplam_iade,
  round(sum(t.sale - t.refund),2) elde_kalan, round(sum(o.net_total_final_price),2) ikas_net_toplam
from o left join t using (source_order_id);
