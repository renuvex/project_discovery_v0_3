-- $1 tenant_id, $2 store_id, $3 kind, $4 dedupe_key (nullable), $5 payload (jsonb text), $6 max_attempts (nullable),
-- $7 delay in milliseconds (nullable). Runs inside the caller's transaction, so the job exists only if the data commits.
-- Returns the job id and whether it was created; an active job with the same dedupe key is returned instead of a new one.
-- Under a concurrent insert of the same key the statement can return no row; the caller retries.
with ins as (
  insert into job (tenant_id, store_id, kind, dedupe_key, payload, max_attempts, run_after)
  values ($1, $2, $3, $4, $5::jsonb, coalesce($6::integer, 5),
          clock_timestamp() + make_interval(secs => coalesce($7::double precision, 0) / 1000))
  on conflict (tenant_id, kind, dedupe_key) where dedupe_key is not null and state in ('queued', 'running') do nothing
  returning id, true as created
)
select id, created from ins
union all
select id, false from job
where $4::text is not null and tenant_id = $1 and kind = $3 and dedupe_key = $4 and state in ('queued', 'running')
  and not exists (select 1 from ins)
limit 1
