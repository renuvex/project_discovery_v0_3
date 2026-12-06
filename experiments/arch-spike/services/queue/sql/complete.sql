-- $1 job id, $2 lease token. Only the current lease owner (same claim) can complete; no row means the lease was lost.
update job
set state = 'succeeded', finished_at = clock_timestamp(), lease_owner = null, lease_until = null
where id = $1 and state = 'running' and lease_owner = $2
returning id
