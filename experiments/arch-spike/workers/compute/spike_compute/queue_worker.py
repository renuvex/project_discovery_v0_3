"""Python worker for the job queue spike (IP-2 criterion b).

Runs exactly the same SQL as the TypeScript workers (services/queue/sql/*.sql), so job state, leases, attempts and
checkpoints follow one contract in both languages. Delivery layers: thin (SKIP LOCKED with tenant fairness) and pgmq.
pg-boss has no official Python client; its jobs can only be claimed through pg-boss's internal schema, which this spike
does not do (see services/queue/README.md).

Usage: QUEUE_DATABASE_URL=... python -m spike_compute.queue_worker --delivery thin|pgmq [--once]
"""
from __future__ import annotations

import argparse
import json
import os
import re
import time
import uuid
from pathlib import Path
from typing import Callable

import psycopg
from psycopg.rows import dict_row

from spike_compute.generated.job import StartedJob

_SQL_DIR = Path(__file__).resolve().parents[3] / "services" / "queue" / "sql"
_QUEUE = "jobs"


def _load(name: str) -> str:
    """Reads a shared statement and rewrites $1, $2, ... to psycopg named parameters (repeated placeholders stay correct)."""
    return re.sub(r"\$(\d+)", r"%(p\1)s", (_SQL_DIR / name).read_text(encoding="utf-8"))


def _params(*values: object) -> dict[str, object]:
    return {f"p{i + 1}": v for i, v in enumerate(values)}


SQL = {n: _load(f"{n}.sql") for n in ("enqueue", "start", "claim-fair", "heartbeat", "complete", "fail", "reap")}


def _job(row: dict) -> StartedJob:
    return StartedJob(id=str(row["id"]), tenant_id=row["tenant_id"], store_id=row["store_id"], kind=row["kind"],
                      payload=row["payload"], attempts=row["attempts"], max_attempts=row["max_attempts"],
                      checkpoint=row["checkpoint"])


class Thin:
    name = "thin"

    def claim(self, conn: psycopg.Connection, lease_token: str, lease_ms: int):
        row = conn.execute(SQL["claim-fair"], _params(lease_token, lease_ms)).fetchone()
        return (_job(row), None) if row else None

    def settle(self, conn: psycopg.Connection, job: StartedJob, token: object, requeue_delay_ms: int | None) -> None:
        pass


class Pgmq:
    name = "pgmq"

    def claim(self, conn: psycopg.Connection, lease_token: str, lease_ms: int):
        for _ in range(8):
            m = conn.execute("select msg_id, message from pgmq.read(%s, %s::integer, 1)", (_QUEUE, -(-lease_ms // 1000))).fetchone()
            if not m:
                return None
            job_id = str(m["message"]["job_id"])
            row = conn.execute(SQL["start"], _params(job_id, lease_token, lease_ms)).fetchone()
            if row:
                return _job(row), m["msg_id"]
            st = conn.execute("select state from job where id = %s", (job_id,)).fetchone()
            if st is None or st["state"] in ("succeeded", "failed", "cancelled"):
                conn.execute("select pgmq.delete(%s, %s::bigint)", (_QUEUE, m["msg_id"]))
        return None

    def settle(self, conn: psycopg.Connection, job: StartedJob, token: object, requeue_delay_ms: int | None) -> None:
        conn.execute("select pgmq.delete(%s, %s::bigint)", (_QUEUE, token))
        if requeue_delay_ms is not None:
            conn.execute("select pgmq.send(%s, jsonb_build_object('job_id', %s::bigint), %s::integer)",
                         (_QUEUE, job.id, -(-requeue_delay_ms // 1000)))


Handler = Callable[[StartedJob, Callable[[dict | None], bool]], None]


def run_once(conn: psycopg.Connection, delivery, worker: str, handler: Handler,
             lease_ms: int = 30_000, retry_delay_ms: int = 1_000) -> tuple[str, StartedJob | None]:
    """One worker step. conn must be in autocommit mode; outcome and delivery settle share one transaction."""
    # Lease token unique per claim (worker id plus a random part): two processes with the same worker id never act on
    # each other's claim. Same rule as newLeaseToken in services/queue/src/job-store.ts.
    lease = f"{worker}:{uuid.uuid4()}"
    claimed = delivery.claim(conn, lease, lease_ms)
    if not claimed:
        return "idle", None
    job, token = claimed

    def beat(checkpoint: dict | None = None) -> bool:
        cp = None if checkpoint is None else json.dumps(checkpoint)
        return conn.execute(SQL["heartbeat"], _params(job.id, lease, lease_ms, cp)).fetchone() is not None

    error: str | None = None
    try:
        handler(job, beat)
    except Exception as e:  # the job records the failure; the worker keeps running
        error = str(e) or type(e).__name__
    with conn.transaction():
        if error is None:
            done = conn.execute(SQL["complete"], _params(job.id, lease)).fetchone() is not None
            if done:
                delivery.settle(conn, job, token, None)
            return ("succeeded" if done else "lease_lost"), job
        f = conn.execute(SQL["fail"], _params(job.id, lease, error, retry_delay_ms)).fetchone()
        if f is None:
            return "lease_lost", job
        delivery.settle(conn, job, token, retry_delay_ms if f["state"] == "queued" else None)
        return ("retry" if f["state"] == "queued" else "failed"), job


def connect(url: str) -> psycopg.Connection:
    return psycopg.connect(url, autocommit=True, row_factory=dict_row, connect_timeout=10)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--delivery", choices=["thin", "pgmq"], required=True)
    ap.add_argument("--once", action="store_true")
    args = ap.parse_args()
    delivery = Thin() if args.delivery == "thin" else Pgmq()
    url = os.environ["QUEUE_DATABASE_URL"]

    def handler(job: StartedJob, beat: Callable[[dict | None], bool]) -> None:
        # Spike handler: records that the Python worker processed the job, through the contract's checkpoint.
        beat({"processed_by": "python", "kind": job.kind})

    with connect(url) as conn:
        last_reap = 0.0
        while True:
            # Any worker may return expired leases to the queue; every few seconds is enough.
            if time.monotonic() - last_reap > 5:
                conn.execute(SQL["reap"])
                last_reap = time.monotonic()
            result, job = run_once(conn, delivery, f"py-{os.getpid()}", handler)
            print(json.dumps({"result": result, "job_id": job.id if job else None}))
            if args.once:
                break
            if result == "idle":
                time.sleep(0.5)


if __name__ == "__main__":
    main()
