"""IP-4 acceptance tests (written before the implementation).

A Python worker takes a compute job from the delivery layer chosen in IP-2 (thin SKIP LOCKED, D-033) using types generated
from the shared contracts, computes net collection per business x day x currency with Decimal, writes ONLY its own result
table, keeps currencies apart, matches the database's own SQL computation exactly, and is refused when it tries to write
the financial tables.

Scratch database `compute_test` on the queue server (127.0.0.1:5433, synthetic data only).
Run: uv run --env-file ../../.env pytest -q tests_net_collection.py
"""
from __future__ import annotations

import json
import os
import random
import secrets
import threading
import time
import uuid
from decimal import Decimal
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

import psycopg
import pytest
from psycopg.rows import dict_row

from spike_compute import net_collection
from spike_compute.queue_worker import SQL, Thin, _params, run_once

ROOT = Path(__file__).resolve().parents[2]
TZ = "Europe/Istanbul"


def _server_url(dbname: str) -> str:
    base = os.environ.get("QUEUE_DATABASE_URL") or os.environ["DATABASE_URL"]
    p = urlsplit(base)
    host = (p.hostname or "127.0.0.1").replace("localhost", "127.0.0.1")
    netloc = f"{p.username}:{p.password}@{host}:5433" if p.username else f"{host}:5433"
    return urlunsplit((p.scheme, netloc, f"/{dbname}", "", ""))


@pytest.fixture(scope="module")
def env():
    admin = psycopg.connect(_server_url("postgres"), autocommit=True, connect_timeout=10)
    admin.execute("drop database if exists compute_test with (force)")
    admin.execute("create database compute_test")
    admin.execute("revoke connect on database compute_test from public")
    owner = psycopg.connect(_server_url("compute_test"), autocommit=True, row_factory=dict_row, connect_timeout=10)
    owner.execute((ROOT / "services/queue/migrations/001_job.up.sql").read_text(encoding="utf-8"))
    owner.execute((Path(__file__).parent / "migrations/001_net_collection.up.sql").read_text(encoding="utf-8"))
    role, password = f"spike_compute_{secrets.token_hex(6)}", secrets.token_urlsafe(24)
    net_collection.grant_worker_role(owner, role, password, "compute_test")
    p = urlsplit(_server_url("compute_test"))
    worker_url = urlunsplit((p.scheme, f"{role}:{password}@{p.hostname}:{p.port}", p.path, "", ""))
    worker = psycopg.connect(worker_url, autocommit=True, row_factory=dict_row, connect_timeout=10)
    yield {"owner": owner, "worker": worker, "role": role, "worker_url": worker_url}
    worker.close()
    owner.execute(f"drop owned by {role}")
    owner.execute(f"drop role {role}")
    owner.close()
    admin.execute("drop database if exists compute_test with (force)")
    admin.close()


def _business(owner, tz: str = TZ) -> str:
    bid = str(uuid.uuid4())
    owner.execute("insert into business (id, time_zone) values (%s, %s)", (bid, tz))
    return bid


def _tx(owner, bid, at: str, typ: str, status: str, amount: str | None, currency: str, deleted: bool = False):
    owner.execute("""insert into fin_transaction (business_id, id, occurred_at, type, status, amount, currency, deleted)
                     values (%s, %s, %s, %s, %s, %s, %s, %s)""",
                  (bid, str(uuid.uuid4()), at, typ, status, amount, currency, deleted))


def _enqueue(owner, bid, day_from: str, day_to: str) -> str:
    payload = json.dumps({"business_id": bid, "day_from": day_from, "day_to": day_to})
    row = owner.execute(SQL["enqueue"], _params(bid, None, "net_collection", None, payload, None, None)).fetchone()
    return str(row["id"])


def _run(env) -> tuple[str, object]:
    return run_once(env["worker"], Thin(), "py-net", net_collection.handler(env["worker"]), lease_ms=30_000, retry_delay_ms=0)


def _python_rows(owner, bid):
    return owner.execute("""select day::text, currency, gross::text, refund::text, void::text, net::text,
                                   unknown_amount_count, transaction_count
                            from daily_net_collection where business_id = %s order by day, currency""", (bid,)).fetchall()


def _sql_rows(owner, bid, day_from, day_to):
    return owner.execute((Path(__file__).parent / "sql/net_collection_reference.sql").read_text(encoding="utf-8"),
                         {"business_id": bid, "day_from": day_from, "day_to": day_to}).fetchall()


def test_worker_computes_per_currency_and_matches_sql_exactly(env):
    owner = env["owner"]
    a = _business(owner)
    # Day boundary in Europe/Istanbul: 20:59 UTC is 23:59 local (1 Dec), 21:00 UTC is 00:00 local (2 Dec).
    _tx(owner, a, "2026-12-01 20:59:00+00", "SALE", "SUCCESS", "0.1", "TRY")
    _tx(owner, a, "2026-12-01 10:00:00+00", "SALE", "SUCCESS", "0.2", "TRY")
    _tx(owner, a, "2026-12-01 11:00:00+00", "SALE", "SUCCESS", "100.10", "EUR")
    _tx(owner, a, "2026-12-01 21:00:00+00", "SALE", "SUCCESS", "1234567890123456789012345678.123456789012345678", "TRY")
    _tx(owner, a, "2026-12-02 09:00:00+00", "REFUND", "SUCCESS", "0.3", "TRY")
    _tx(owner, a, "2026-12-02 09:30:00+00", "VOID", "SUCCESS", "0.01", "TRY")
    _tx(owner, a, "2026-12-02 10:00:00+00", "SALE", "FAILED", "999", "TRY")                    # not counted
    _tx(owner, a, "2026-12-02 10:30:00+00", "SALE", "SUCCESS", "500", "TRY", deleted=True)     # removed by the source
    _tx(owner, a, "2026-12-02 11:00:00+00", "SALE", "SUCCESS", "7", "JPY")
    _enqueue(owner, a, "2026-12-01", "2026-12-02")
    result, job = _run(env)
    assert result == "succeeded"
    assert job.tenant_id == a and job.kind == "net_collection"
    py, sql = _python_rows(owner, a), _sql_rows(owner, a, "2026-12-01", "2026-12-02")
    assert py == sql
    by_key = {(r["day"], r["currency"]): r for r in py}
    # Currencies stay apart: 1 Dec has TRY and EUR rows, never one combined total.
    assert by_key[("2026-12-01", "TRY")]["net"] == "0.3"            # 0.1 + 0.2 exactly, no float error
    assert by_key[("2026-12-01", "EUR")]["net"] == "100.1"
    assert by_key[("2026-12-02", "TRY")]["net"] == "1234567890123456789012345677.813456789012345678"
    assert by_key[("2026-12-02", "JPY")]["net"] == "7"
    assert len(py) == 4


def test_missing_amount_is_unknown_not_zero(env):
    owner = env["owner"]
    b = _business(owner)
    _tx(owner, b, "2026-12-03 09:00:00+00", "SALE", "SUCCESS", "10", "TRY")
    _tx(owner, b, "2026-12-03 10:00:00+00", "SALE", "SUCCESS", None, "TRY")
    _tx(owner, b, "2026-12-03 11:00:00+00", "SALE", "SUCCESS", "5", "EUR")
    _enqueue(owner, b, "2026-12-03", "2026-12-03")
    assert _run(env)[0] == "succeeded"
    py = {r["currency"]: r for r in _python_rows(owner, b)}
    assert py["TRY"]["net"] is None and py["TRY"]["gross"] is None and py["TRY"]["unknown_amount_count"] == 1
    assert py["EUR"]["net"] == "5" and py["EUR"]["unknown_amount_count"] == 0
    assert _python_rows(owner, b) == _sql_rows(owner, b, "2026-12-03", "2026-12-03")


def test_rerun_replaces_results_without_duplicates_and_other_businesses_are_untouched(env):
    owner = env["owner"]
    c, d = _business(owner), _business(owner)
    _tx(owner, c, "2026-12-04 09:00:00+00", "SALE", "SUCCESS", "3", "TRY")
    _tx(owner, d, "2026-12-04 09:00:00+00", "SALE", "SUCCESS", "4", "TRY")
    _enqueue(owner, d, "2026-12-04", "2026-12-04")
    assert _run(env)[0] == "succeeded"
    d_before = _python_rows(owner, d)
    _enqueue(owner, c, "2026-12-04", "2026-12-04")
    assert _run(env)[0] == "succeeded"
    _tx(owner, c, "2026-12-04 10:00:00+00", "REFUND", "SUCCESS", "1", "TRY")
    _enqueue(owner, c, "2026-12-04", "2026-12-04")
    assert _run(env)[0] == "succeeded"
    rows = _python_rows(owner, c)
    assert [(r["currency"], r["net"]) for r in rows] == [("TRY", "2")]
    assert _python_rows(owner, d) == d_before


def test_worker_role_cannot_write_financial_tables(env):
    w = env["worker"]
    some = env["owner"].execute("select business_id, id from fin_transaction limit 1").fetchone()
    for stmt, params in [
        ("insert into fin_transaction (business_id, id, occurred_at, type, status, amount, currency, deleted) "
         "values (%s, %s, now(), 'SALE', 'SUCCESS', 1, 'TRY', false)", (some["business_id"], str(uuid.uuid4()))),
        ("update fin_transaction set amount = 0 where id = %s", (some["id"],)),
        ("delete from fin_transaction where id = %s", (some["id"],)),
        ("truncate fin_transaction", None),
        ("update business set time_zone = 'UTC'", None),
    ]:
        with pytest.raises(psycopg.errors.InsufficientPrivilege):
            w.execute(stmt, params)
    # Job rows: the worker may move a job through its lifecycle, but not create jobs or change who/what a job is for.
    job = env["owner"].execute("select id from job limit 1").fetchone()
    for stmt in ["update job set tenant_id = 'x' where id = %s", "update job set payload = '{}' where id = %s",
                 "update job set kind = 'other' where id = %s", "update job set max_attempts = 99 where id = %s",
                 "update job set dedupe_key = 'x' where id = %s", "delete from job where id = %s"]:
        with pytest.raises(psycopg.errors.InsufficientPrivilege):
            w.execute(stmt, (job["id"],))
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        w.execute(SQL["enqueue"], _params(str(uuid.uuid4()), None, "net_collection", None, "{}", None, None))
    role = w.execute("select rolsuper, rolbypassrls from pg_roles where rolname = current_user").fetchone()
    assert role == {"rolsuper": False, "rolbypassrls": False}


def test_property_random_transactions_match_sql(env):
    owner = env["owner"]
    rng = random.Random(20261206)
    currencies = ["TRY", "EUR", "USD", "JPY", "BHD"]
    for _ in range(25):
        bid = _business(owner, rng.choice([TZ, "UTC", "America/New_York"]))
        for _ in range(rng.randint(1, 40)):
            at = f"2026-12-{rng.randint(10, 12):02d} {rng.randint(0, 23):02d}:{rng.randint(0, 59):02d}:00+00"
            amount = None if rng.random() < 0.03 else str(
                Decimal(rng.randint(0, 10**rng.randint(1, 15))) / (Decimal(10) ** rng.randint(0, 6)))
            _tx(owner, bid, at, rng.choice(["SALE", "SALE", "REFUND", "VOID"]),
                rng.choice(["SUCCESS", "SUCCESS", "SUCCESS", "FAILED", "PENDING"]), amount, rng.choice(currencies),
                deleted=rng.random() < 0.05)
        _enqueue(owner, bid, "2026-12-10", "2026-12-12")
        assert _run(env)[0] == "succeeded"
        assert _python_rows(owner, bid) == _sql_rows(owner, bid, "2026-12-10", "2026-12-12")


def _job(owner, bid, day_from, day_to):
    """A started job row for calling compute() directly (as run_once would hand it over)."""
    jid = _enqueue(owner, bid, day_from, day_to)
    row = owner.execute("""update job set state = 'running', lease_owner = 'test', lease_until = now() + interval '1 minute',
                             attempts = 1 where id = %s
                           returning id, tenant_id, store_id, kind, payload, attempts, max_attempts, checkpoint""", (jid,)).fetchone()
    return net_collection.StartedJob(**{**row, "id": str(row["id"])})


def test_a_run_that_read_older_data_cannot_commit_over_a_newer_result(env):
    """Two runs for the same business: the first one reads, then newer data arrives and a second run computes it. The
    final table must equal the latest data (the stale first run must not overwrite it)."""
    owner = env["owner"]
    bid = _business(owner)
    _tx(owner, bid, "2026-12-05 09:00:00+00", "SALE", "SUCCESS", "3", "TRY")
    first, second = _job(owner, bid, "2026-12-05", "2026-12-05"), _job(owner, bid, "2026-12-05", "2026-12-05")
    read_done, release = threading.Event(), threading.Event()

    def pause():
        read_done.set()
        assert release.wait(10)

    c1 = psycopg.connect(env["worker_url"], autocommit=True, row_factory=dict_row)
    c2 = psycopg.connect(env["worker_url"], autocommit=True, row_factory=dict_row)
    errors: list[BaseException] = []

    def run(conn, job, hook):
        try:
            net_collection.compute(conn, job, beat=lambda cp=None: True, pause_after_read=hook)
        except BaseException as e:  # surfaced by the assertions below
            errors.append(e)

    t1 = threading.Thread(target=run, args=(c1, first, pause))
    t1.start()
    assert read_done.wait(10)
    _tx(owner, bid, "2026-12-05 10:00:00+00", "SALE", "SUCCESS", "4", "TRY")   # newer data, total now 7
    t2 = threading.Thread(target=run, args=(c2, second, None))
    t2.start()
    time.sleep(0.5)
    second_finished_early = not t2.is_alive()
    release.set()
    t1.join(10); t2.join(10)
    c1.close(); c2.close()
    assert not errors, errors
    assert not second_finished_early, "the second run must wait while the first one holds the business"
    assert [(r["currency"], r["net"]) for r in _python_rows(owner, bid)] == [("TRY", "7")]
    assert _python_rows(owner, bid) == _sql_rows(owner, bid, "2026-12-05", "2026-12-05")


def test_hand_computed_cases_dst_negative_bounds_and_failed_only_groups(env):
    """Expected values computed by hand, independent of the SQL reference (which shares the day expression)."""
    owner = env["owner"]
    ny = _business(owner, "America/New_York")
    # 1 November 2026: clocks go back at 02:00 EDT (06:00 UTC) to 01:00 EST; the local day has 25 hours.
    _tx(owner, ny, "2026-11-01 04:30:00+00", "SALE", "SUCCESS", "1", "USD")      # 00:30 EDT, 1 Nov
    _tx(owner, ny, "2026-11-01 05:30:00+00", "SALE", "SUCCESS", "10", "USD")     # 01:30 EDT, 1 Nov
    _tx(owner, ny, "2026-11-01 06:30:00+00", "SALE", "SUCCESS", "100", "USD")    # 01:30 EST (second time), 1 Nov
    _tx(owner, ny, "2026-11-02 04:30:00+00", "SALE", "SUCCESS", "1000", "USD")   # 23:30 EST, 1 Nov
    _tx(owner, ny, "2026-11-02 05:30:00+00", "SALE", "SUCCESS", "10000", "USD")  # 00:30 EST, 2 Nov
    _tx(owner, ny, "2026-11-02 06:00:00+00", "REFUND", "SUCCESS", "-5.5", "USD")  # negative source amount kept as is
    # Money contract bounds: 28 integer and 18 fraction digits.
    big = "9" * 27 + "." + "9" * 18
    _tx(owner, ny, "2026-11-02 07:00:00+00", "SALE", "SUCCESS", big, "EUR")
    _tx(owner, ny, "2026-11-02 07:30:00+00", "SALE", "SUCCESS", "0." + "0" * 17 + "1", "EUR")
    # A group with only failed and source-deleted rows: a known zero (rows exist, none counts), not unknown.
    _tx(owner, ny, "2026-11-02 08:00:00+00", "SALE", "FAILED", "50", "GBP")
    _tx(owner, ny, "2026-11-02 08:30:00+00", "SALE", "SUCCESS", "60", "GBP", deleted=True)
    _enqueue(owner, ny, "2026-11-01", "2026-11-02")
    assert _run(env)[0] == "succeeded"
    got = {(r["day"], r["currency"]): (r["gross"], r["refund"], r["net"], r["unknown_amount_count"]) for r in _python_rows(owner, ny)}
    assert got == {
        ("2026-11-01", "USD"): ("1111", "0", "1111", 0),
        ("2026-11-02", "USD"): ("10000", "-5.5", "10005.5", 0),
        ("2026-11-02", "EUR"): ("1" + "0" * 27, "0", "1" + "0" * 27, 0),
        ("2026-11-02", "GBP"): ("0", "0", "0", 0),
    }
    assert _python_rows(owner, ny) == _sql_rows(owner, ny, "2026-11-01", "2026-11-02")


def test_a_worker_whose_lease_was_lost_writes_nothing(env):
    """The job is reaped (lease expired) before the worker computes: the in-transaction heartbeat fails and no result
    row is written."""
    owner, w = env["owner"], env["worker"]
    bid = _business(owner)
    _tx(owner, bid, "2026-12-06 09:00:00+00", "SALE", "SUCCESS", "9", "TRY")
    job = _job(owner, bid, "2026-12-06", "2026-12-06")  # running, owned by lease token 'test'
    owner.execute("update job set lease_until = now() - interval '1 second' where id = %s", (int(job.id),))
    assert [r["id"] for r in owner.execute(SQL["reap"]).fetchall()] == [int(job.id)]

    def beat(cp=None):
        return w.execute(SQL["heartbeat"], _params(job.id, "test", 30_000, None)).fetchone() is not None

    with pytest.raises(net_collection.LeaseLost):
        net_collection.compute(w, job, beat=beat)
    assert _python_rows(owner, bid) == []
