-- IP-4 compute worker. Financial source tables are owned by the ingest side; the compute worker's role may only read them
-- and write its own result table (grants: spike_compute/net_collection.py grant_worker_role).
create table business (
  id uuid primary key,
  time_zone text not null  -- IANA zone of the business's reporting day
);

-- Collection events as in D-029: type SALE / REFUND / VOID, only SUCCESS counts, source-deleted rows are excluded,
-- a missing amount is unknown (never zero), currencies are never summed together.
create table fin_transaction (
  business_id uuid not null references business (id),
  id uuid not null,
  occurred_at timestamptz not null,
  type text not null check (type in ('SALE', 'REFUND', 'VOID')),
  status text not null,
  amount numeric,
  currency text not null,
  deleted boolean not null default false,
  primary key (business_id, id)
);

-- The worker's own result: one row per business x local day x currency.
create table daily_net_collection (
  business_id uuid not null references business (id),
  day date not null,
  currency text not null,
  gross numeric,
  refund numeric,
  void numeric,
  net numeric,
  unknown_amount_count integer not null,
  transaction_count integer not null,
  job_id bigint not null,
  computed_at timestamptz not null default clock_timestamp(),
  primary key (business_id, day, currency),
  -- Either every sum is known, or (some successful amount missing) every sum is unknown.
  check ((unknown_amount_count = 0) = (gross is not null and refund is not null and void is not null and net is not null))
);
