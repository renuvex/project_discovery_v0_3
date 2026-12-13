"""Python path of the database tools experiment: the schema from the shared dbmate migrations, psycopg 3.3.9.

Prints one JSON line of booleans; no connection strings or data values.
"""
import json
import os
import uuid
from decimal import Decimal

import psycopg

url, biz = os.environ["APP_URL"], os.environ["BIZ"]
result = {}
with psycopg.connect(url, connect_timeout=5) as conn:
    value = Decimal("98765432109876543210.987654321098765432")
    with conn.transaction():
        conn.execute("select set_config('app.business_id', %s, true)", (biz,))
        pid1 = conn.execute("select pg_backend_pid()").fetchone()[0]
        oid = uuid.uuid4()
        conn.execute("insert into ledger.business_order (business_id, id, order_number, total, currency) "
                     "values (%s, %s, 'py', %s, 'TRY')", (biz, oid, value))
        got = conn.execute("select total from ledger.business_order where id = %s", (oid,)).fetchone()[0]
        result["decimal_exact"] = isinstance(got, Decimal) and got == value and str(got) == str(value)
        owners = {r[0] for r in conn.execute("select business_id::text from ledger.business_order")}
        result["only_own_business"] = owners == {biz}
        pid2 = conn.execute("select pg_backend_pid()").fetchone()[0]
        result["same_backend"] = pid1 == pid2
    try:
        with conn.transaction():
            conn.execute("select count(*) from ledger.business_order").fetchone()
        result["no_scope_error"] = False
    except psycopg.Error as e:
        result["no_scope_error"] = "no business set" in str(e)
print(json.dumps(result))
