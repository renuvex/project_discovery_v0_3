-- $1 job id, $2 lease token, $3 error text, $4 retry delay in milliseconds.
-- Requeues after the delay while attempts remain, otherwise marks the job failed. Only the current lease owner.
update job
set state = case when attempts >= max_attempts then 'failed' else 'queued' end,
    run_after = case when attempts >= max_attempts then run_after
                     else clock_timestamp() + make_interval(secs => $4::double precision / 1000) end,
    finished_at = case when attempts >= max_attempts then clock_timestamp() end,
    last_error = left($3, 500), lease_owner = null, lease_until = null
where id = $1 and state = 'running' and lease_owner = $2
returning id, state
