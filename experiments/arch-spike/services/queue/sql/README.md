# Job contract statements

Shared by the TypeScript workers (`src/job-store.ts`) and the Python worker (`workers/compute/spike_compute/queue_worker.py`),
so both languages run exactly the same SQL. Placeholders are `$1`, `$2`, ...; the Python side rewrites them to named
parameters. Do not use the `%` character in these files (psycopg treats it as a placeholder marker).

Columns returned for a started job are always: id, tenant_id, store_id, kind, payload, attempts, max_attempts, checkpoint.
