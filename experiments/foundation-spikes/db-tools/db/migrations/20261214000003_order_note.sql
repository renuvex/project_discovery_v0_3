-- migrate:up
set lock_timeout = '5s';
alter table ledger.business_order add column note text;

-- migrate:down
set lock_timeout = '5s';
alter table ledger.business_order drop column note;
