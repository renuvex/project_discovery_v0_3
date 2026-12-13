-- migrate:up
-- Scenario V8: a change that needs an exclusive lock; with lock_timeout it must fail fast instead of hanging.
set lock_timeout = '2s';
alter table ledger.business_order add column lock_probe int;

-- migrate:down
alter table ledger.business_order drop column lock_probe;
