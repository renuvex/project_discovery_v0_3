-- Returns jobs whose lease expired (crashed or stalled worker) to the queue, or fails them when no attempts remain.
-- A late complete/fail from the old owner then finds no matching owner and is rejected.
update job
set state = case when attempts >= max_attempts then 'failed' else 'queued' end,
    finished_at = case when attempts >= max_attempts then clock_timestamp() end,
    last_error = 'lease expired', lease_owner = null, lease_until = null
where state = 'running' and lease_until < clock_timestamp()
returning id, state
