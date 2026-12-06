-- Returns jobs whose lease expired (crashed or stalled worker) to the queue, or fails them when no attempts remain.
-- A late complete/fail from the old owner then finds no matching owner and is rejected.
-- Rows locked by a running transaction (e.g. a compute step holding its job row while it writes) are skipped and picked
-- up by a later reap, so one long transaction never stalls reaping for every tenant.
with expired as (
  select id from job
  where state = 'running' and lease_until < clock_timestamp()
  for update skip locked
)
update job
set state = case when attempts >= max_attempts then 'failed' else 'queued' end,
    finished_at = case when attempts >= max_attempts then clock_timestamp() end,
    last_error = 'lease expired', lease_owner = null, lease_until = null
from expired
where job.id = expired.id
returning job.id, job.state
