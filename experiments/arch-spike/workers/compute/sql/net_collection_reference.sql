-- Reference computation of net collection in SQL (exact NUMERIC), used to check the Python worker row by row.
-- Parameters: %(business_id)s, %(day_from)s, %(day_to)s (local days of the business). Same rules as the worker:
-- SUCCESS and not deleted count; net = gross - refund - void; any successful row without an amount makes the whole
-- group unknown (NULL), never zero; one row per day and currency.
select g.day::text, g.currency,
       case when g.unknown = 0 then trim_scale(g.gross)::text end as gross,
       case when g.unknown = 0 then trim_scale(g.refund)::text end as refund,
       case when g.unknown = 0 then trim_scale(g.void)::text end as void,
       case when g.unknown = 0 then trim_scale(g.gross - g.refund - g.void)::text end as net,
       g.unknown::int as unknown_amount_count, g.n::int as transaction_count
from (
  select (t.occurred_at at time zone b.time_zone)::date as day, t.currency,
         coalesce(sum(t.amount) filter (where t.type = 'SALE' and t.status = 'SUCCESS' and not t.deleted), 0) as gross,
         coalesce(sum(t.amount) filter (where t.type = 'REFUND' and t.status = 'SUCCESS' and not t.deleted), 0) as refund,
         coalesce(sum(t.amount) filter (where t.type = 'VOID' and t.status = 'SUCCESS' and not t.deleted), 0) as void,
         count(*) filter (where t.status = 'SUCCESS' and not t.deleted and t.amount is null) as unknown,
         count(*) as n
  from fin_transaction t join business b on b.id = t.business_id
  where t.business_id = %(business_id)s
    and (t.occurred_at at time zone b.time_zone)::date between %(day_from)s::date and %(day_to)s::date
  group by 1, 2
) g
order by g.day, g.currency
