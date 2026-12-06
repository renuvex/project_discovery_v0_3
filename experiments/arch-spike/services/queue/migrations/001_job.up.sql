-- Job contract (D-028): job state is the product's own table; the delivery layer (thin SKIP LOCKED, pg-boss, pgmq)
-- only hands job ids to workers. Every adapter reads and writes this table through the statements in ../sql/.
create table if not exists job (
  id bigint generated always as identity primary key,
  tenant_id text not null,
  store_id text,
  kind text not null,
  dedupe_key text,
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
  state text not null default 'queued'
    check (state in ('queued', 'running', 'succeeded', 'failed', 'cancelled')),
  attempts integer not null default 0,
  max_attempts integer not null default 5 check (max_attempts > 0),
  run_after timestamptz not null default clock_timestamp(),
  lease_owner text,
  lease_until timestamptz,
  heartbeat_at timestamptz,
  checkpoint jsonb,
  last_error text,
  created_at timestamptz not null default clock_timestamp(),
  started_at timestamptz,
  -- Last time any attempt was claimed (started_at keeps the first start); fairness ranks tenants by this.
  claimed_at timestamptz,
  finished_at timestamptz,
  -- A running job always has an owner and a lease; any other state has neither.
  check ((state = 'running') = (lease_owner is not null and lease_until is not null))
);

-- At most one active (queued or running) job per tenant, kind and dedupe key.
create unique index if not exists job_dedupe_active on job (tenant_id, kind, dedupe_key)
  where dedupe_key is not null and state in ('queued', 'running');
create index if not exists job_ready on job (tenant_id, id) where state = 'queued';
create index if not exists job_running on job (tenant_id) where state = 'running';
create index if not exists job_lease on job (lease_until) where state = 'running';
-- Least-recently-served lookup for tenant fairness (claim-fair.sql).
create index if not exists job_tenant_claimed on job (tenant_id, claimed_at) where claimed_at is not null;
