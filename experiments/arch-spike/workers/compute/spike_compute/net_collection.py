"""IP-4: net collection per business x local day x currency, computed by the Python worker with Decimal.

The job comes from the thin delivery layer (D-033) through the shared job statements (queue_worker.py); its record type is
generated from contracts/job.schema.json and amounts follow the money contract (spike_compute/money.py, D-032). Rules as in
D-029: only SUCCESS and not source-deleted rows count; net = gross - refund - void; a successful row without an amount makes
its whole group unknown (NULL), never zero; currencies are never summed together. The worker reads the financial tables and
writes only its own result table; its database role cannot write anything else (grant_worker_role).

The business comes from the job's tenant (set by the server when the job was created), never from the payload alone.
The local day is computed in the database with the business's IANA time zone, so the worker and the SQL reference use the
same time zone database.
"""
from __future__ import annotations

import datetime as dt
import re
from typing import Callable

import psycopg

from spike_compute import money
from spike_compute.generated.job import StartedJob

KIND = "net_collection"
_ROLE = re.compile(r"^spike_compute_[0-9a-f]{12}$")
_DATABASE = re.compile(r"^compute_test[a-z0-9_]*$")


def grant_worker_role(owner: psycopg.Connection, role: str, password: str, database: str) -> None:
    """Creates the worker's login role: read financial tables, write only daily_net_collection, use the job table."""
    if not _ROLE.fullmatch(role) or not _DATABASE.fullmatch(database) or not re.fullmatch(r"[A-Za-z0-9_-]{16,64}", password):
        raise ValueError("unexpected role, database or password format")
    owner.execute(f"create role {role} login nosuperuser nobypassrls nocreatedb nocreaterole password '{password}'")
    owner.execute(f"grant connect on database {database} to {role}")
    owner.execute(f"grant usage on schema public to {role}")
    owner.execute(f"grant select on business, fin_transaction to {role}")
    owner.execute(f"grant select, insert, update, delete on daily_net_collection to {role}")
    # Moving a job through its lifecycle updates only these columns; the worker never creates jobs and cannot change
    # a job's tenant, kind, payload, dedupe key or attempt budget. (It can still change lifecycle columns of any job; a
    # product-grade boundary would expose claim/complete/fail as SECURITY DEFINER functions, see the IP-4 README limits.)
    owner.execute(f"""grant select, update (state, lease_owner, lease_until, heartbeat_at, checkpoint, last_error, attempts,
                      run_after, started_at, finished_at, claimed_at) on job to {role}""")
    # No temporary tables for this role (TEMP is granted to PUBLIC by default).
    owner.execute(f"revoke temp on database {database} from public")


def _payload(job: StartedJob) -> tuple[str, dt.date, dt.date]:
    p = job.payload
    business_id = p.get("business_id")
    if business_id != job.tenant_id:
        raise ValueError("payload business does not match the job's tenant")
    day_from, day_to = dt.date.fromisoformat(p["day_from"]), dt.date.fromisoformat(p["day_to"])
    if day_from > day_to:
        raise ValueError("day_from is after day_to")
    return business_id, day_from, day_to


class LeaseLost(RuntimeError):
    """The worker no longer owns the job; nothing it computed is written."""


def compute(conn: psycopg.Connection, job: StartedJob, beat: Callable[..., bool],
            pause_after_read: Callable[[], None] | None = None) -> int:
    """Recomputes the job's business and day range and replaces earlier results. Returns the number of result rows.

    Read and write happen in ONE transaction that first takes a per-business lock: two runs for the same business are
    serialized, and the later one always reads after the earlier one committed, so a run that read older data can never
    overwrite a newer result. The lease is checked inside the same transaction (the heartbeat locks the job row until
    commit), so a worker whose lease was lost writes nothing. pause_after_read is a test hook only.
    """
    business_id, day_from, day_to = _payload(job)
    with conn.transaction():
        conn.execute("select pg_advisory_xact_lock(hashtextextended('net_collection|' || %s, 0))", (business_id,))
        if not beat(None):
            raise LeaseLost(f"job {job.id}")
        rows = conn.execute(
            """select (t.occurred_at at time zone b.time_zone)::date as day, t.currency, t.type, t.status,
                      t.amount::text as amount, t.deleted
               from fin_transaction t join business b on b.id = t.business_id
               where t.business_id = %s and (t.occurred_at at time zone b.time_zone)::date between %s and %s""",
            (business_id, day_from, day_to)).fetchall()
        if pause_after_read:
            pause_after_read()
        groups: dict[tuple[dt.date, str], dict] = {}
        for r in rows:
            if r["currency"] not in money.CURRENCIES:
                raise money.MoneyError("invalid_currency", repr(r["currency"]))
            # transaction_count counts every source row of the group, including failed and source-deleted ones.
            g = groups.setdefault((r["day"], r["currency"]),
                                  {"SALE": "0", "REFUND": "0", "VOID": "0", "unknown": 0, "n": 0})
            g["n"] += 1
            if r["status"] != "SUCCESS" or r["deleted"]:
                continue
            if r["amount"] is None:
                g["unknown"] += 1
                continue
            g[r["type"]] = money.add(g[r["type"]], money.canonical_amount(r["amount"]))
        conn.execute("delete from daily_net_collection where business_id = %s and day between %s and %s",
                     (business_id, day_from, day_to))
        for (day, currency), g in groups.items():
            known = g["unknown"] == 0
            net = money.sub(money.sub(g["SALE"], g["REFUND"]), g["VOID"]) if known else None
            conn.execute(
                """insert into daily_net_collection (business_id, day, currency, gross, refund, void, net,
                                                     unknown_amount_count, transaction_count, job_id)
                   values (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
                (business_id, day, currency, g["SALE"] if known else None, g["REFUND"] if known else None,
                 g["VOID"] if known else None, net, g["unknown"], g["n"], int(job.id)))
    return len(groups)


def handler(conn: psycopg.Connection) -> Callable[[StartedJob, Callable], None]:
    """Worker handler for queue_worker.run_once; refuses jobs of another kind (no kind routing yet, ADR T1 item 1)."""
    def run(job: StartedJob, beat: Callable) -> None:
        if job.kind != KIND:
            raise ValueError(f"unexpected job kind {job.kind}")
        compute(conn, job, beat)
    return run
