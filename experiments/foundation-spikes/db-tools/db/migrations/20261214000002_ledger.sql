-- migrate:up
set lock_timeout = '5s';
create table ledger.business_order (
  business_id uuid not null references core.business (id),
  id uuid not null,
  order_number text not null,
  total numeric not null,
  currency text not null,
  primary key (business_id, id)
);
alter table ledger.business_order enable row level security;
alter table ledger.business_order force row level security;
create policy business_order_isolation on ledger.business_order using (business_id = sec.app_business_id());
grant select, insert, update, delete on ledger.business_order to dbt_app;

-- migrate:down
drop table ledger.business_order;
