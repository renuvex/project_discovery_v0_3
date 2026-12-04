-- Kişisel veri içermeyen özet (yalnız sayılar, tarihler, durumlar ve toplamlar).
-- Güncel durum sorguları order_current / order_line_current görünümünden okur (her siparişin son sürümü).
-- order_version ve order_line_version tarihçedir; doğrudan toplanırsa çok sürümlü siparişler çift sayılır.
\pset footer off
\echo '== Kayıt sayıları'
select (select count(*) from order_current) as siparis, count(*) as siparis_surumu,
       count(*) - (select count(*) from order_current) as eski_surum,
       (select count(*) from order_line_current) as kalem, (select count(*) from order_line_version) as kalem_surumu,
       (select count(*) from raw_provider_response) as ham_yanit
from order_version;

\echo '== Tarih aralığı (orderedAt, UTC)'
select min(ordered_at) as ilk, max(ordered_at) as son, count(*) filter (where ordered_at is null) as tarihsiz from order_current;

\echo '== Yıllara göre sipariş'
select extract(year from ordered_at at time zone 'Europe/Istanbul')::int as yil, count(*) from order_current group by 1 order by 1;

\echo '== Sipariş durumu'
select status, count(*) from order_current group by 1 order by 2 desc;

\echo '== Ödeme durumu'
select payment_status, count(*) from order_current group by 1 order by 2 desc;

\echo '== Para birimine göre toplamlar (NUMERIC, kayıpsız)'
select currency_code, count(*) as siparis, sum(total_price) as toplam_fiyat, sum(total_final_price) as son_toplam,
       sum(net_total_final_price) as net_son_toplam, count(*) filter (where net_total_final_price is null) as net_bos
from order_current group by 1 order by 2 desc;

\echo '== Net tutarı son toplamdan farklı siparişler (iade/değişiklik etkisi)'
select count(*) filter (where net_total_final_price <> total_final_price) as farkli,
       count(*) filter (where net_total_final_price = 0 and total_final_price > 0) as net_sifir
from order_current;

\echo '== Kalem durumu'
select status, count(*) from order_line_current group by 1 order by 2 desc;

\echo '== Ham yanıttan alan doluluğu (her siparişin en güncel kopyası)'
with o as (
  select distinct on (e->>'id') e
  from raw_provider_response r, jsonb_array_elements((r.body::jsonb)->'data'->'listOrder'->'data') e
  where r.query_name = 'listOrder'
  order by e->>'id', (e->>'updatedAt')::numeric desc, r.id desc
)
select count(*) as siparis,
       count(*) filter (where jsonb_array_length(coalesce(e->'orderAdjustments','[]'::jsonb)) > 0) as indirimli,
       count(*) filter (where coalesce(e->>'couponCode','') <> '') as kuponlu,
       count(*) filter (where jsonb_array_length(coalesce(e->'shippingLines','[]'::jsonb)) > 0) as kargo_satirli,
       count(*) filter (where jsonb_array_length(coalesce(e->'taxLines','[]'::jsonb)) > 0) as vergi_satirli,
       count(*) filter (where jsonb_array_length(coalesce(e->'currencyRates','[]'::jsonb)) > 0) as kur_bilgili
from o;

\echo '== Satış kanalı ve oluşturan'
with o as (
  select distinct on (e->>'id') e
  from raw_provider_response r, jsonb_array_elements((r.body::jsonb)->'data'->'listOrder'->'data') e
  where r.query_name = 'listOrder'
  order by e->>'id', (e->>'updatedAt')::numeric desc, r.id desc
)
select e->'salesChannel'->>'name' as kanal, e->>'createdBy' as olusturan, count(*) from o group by 1,2 order by 3 desc;

\echo '== İndirim türleri'
with o as (
  select distinct on (e->>'id') e
  from raw_provider_response r, jsonb_array_elements((r.body::jsonb)->'data'->'listOrder'->'data') e
  where r.query_name = 'listOrder'
  order by e->>'id', (e->>'updatedAt')::numeric desc, r.id desc
)
select a->>'type' as tur, a->>'amountType' as tutar_turu, count(*)
from o, jsonb_array_elements(coalesce(e->'orderAdjustments','[]'::jsonb)) a group by 1,2 order by 3 desc;
