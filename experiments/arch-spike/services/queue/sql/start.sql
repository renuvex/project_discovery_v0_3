-- $1 job id, $2 lease token (unique per claim), $3 lease in milliseconds. Used by adapters whose delivery layer handed over a job id.
-- Starts only a queued, due job; returns no row if another worker already started it or it is finished.
update job
set state = 'running', lease_owner = $2,
    lease_until = clock_timestamp() + make_interval(secs => $3::double precision / 1000),
    heartbeat_at = clock_timestamp(), attempts = attempts + 1, started_at = coalesce(started_at, clock_timestamp()),
    claimed_at = clock_timestamp()
where id = $1 and state = 'queued' and run_after <= clock_timestamp()
returning id, tenant_id, store_id, kind, payload, attempts, max_attempts, checkpoint
