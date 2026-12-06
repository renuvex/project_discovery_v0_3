-- $1 lease token (worker id plus a random part, unique per claim), $2 lease in milliseconds.
-- Thin delivery layer: claims one due job and starts it in one statement.
-- Fairness: a tenant's k-th oldest due job counts as if the tenant had k-1 more jobs running, so jobs are ranked by
-- (running + k - 1), then by the tenant claimed least recently (never claimed first; retries count), then by job age.
-- Every tenant with due work is served before any tenant gets another slot. Concurrent claimers skip each other's locked
-- rows and take the next best job, so free workers keep working on a tenant alone with work, up to the caps below.
-- Caps: candidates come from the best 64 tenants and at most 16 jobs per tenant. The tenant cap does not change the
-- result (every job of a tenant outside the best 64 ranks below their oldest jobs); the per-tenant cap does when one
-- tenant would fill more than 16 of the top 64, which only matters for more than 16 simultaneous claims on it. A claimer that loses all 64 candidates
-- to concurrent claimers gets no row and retries after its idle pause (more than 64 simultaneous claims, or more than 16
-- on one tenant). Cost per claim: one pass over the due jobs plus a running count and a last-claim lookup per tenant with
-- due work (see README limits).
with now_ as (
  select clock_timestamp() as t  -- one "due" cut-off for the whole statement
), ready as (
  select tenant_id, min(id) as first_id from job
  where state = 'queued' and run_after <= (select t from now_)
  group by tenant_id
), tenant as (
  select t.tenant_id, t.first_id,
         (select count(*) from job r where r.tenant_id = t.tenant_id and r.state = 'running') as running,
         (select max(s.claimed_at) from job s where s.tenant_id = t.tenant_id) as last_claim
  from ready t
), best_tenant as (
  select * from tenant order by running, last_claim nulls first, first_id limit 64
), candidate as (
  select j.id, tn.running + j.k - 1 as load, tn.last_claim
  from best_tenant tn
  cross join lateral (
    select x.id, row_number() over (order by x.id) as k
    from (
      select q.id from job q
      where q.tenant_id = tn.tenant_id and q.state = 'queued' and q.run_after <= (select t from now_)
      order by q.id
      limit 16
    ) x
  ) j
  order by load, last_claim nulls first, j.id
  limit 64
), picked as (
  select job.id from job join candidate c on c.id = job.id
  where job.state = 'queued'
  order by c.load, c.last_claim nulls first, c.id
  limit 1
  for update of job skip locked
)
update job
set state = 'running', lease_owner = $1,
    lease_until = clock_timestamp() + make_interval(secs => $2::double precision / 1000),
    heartbeat_at = clock_timestamp(), attempts = attempts + 1, started_at = coalesce(started_at, clock_timestamp()),
    claimed_at = clock_timestamp()
from picked
where job.id = picked.id
returning job.id, job.tenant_id, job.store_id, job.kind, job.payload, job.attempts, job.max_attempts, job.checkpoint
