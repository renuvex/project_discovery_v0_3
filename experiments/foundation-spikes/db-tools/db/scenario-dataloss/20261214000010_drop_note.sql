-- migrate:up
-- Scenario V5: a destructive change. Does the tool itself warn before it runs?
alter table ledger.business_order drop column note;

-- migrate:down
alter table ledger.business_order add column note text;
