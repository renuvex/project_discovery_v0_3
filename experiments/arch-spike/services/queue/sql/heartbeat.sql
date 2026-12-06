-- $1 job id, $2 lease token, $3 lease in milliseconds, $4 checkpoint (jsonb text, nullable: keep the stored one).
-- Extends the lease only for the current owner; no row means the lease was lost and the worker must stop.
update job
set lease_until = clock_timestamp() + make_interval(secs => $3::double precision / 1000),
    heartbeat_at = clock_timestamp(), checkpoint = coalesce($4::jsonb, checkpoint)
where id = $1 and state = 'running' and lease_owner = $2
returning id
