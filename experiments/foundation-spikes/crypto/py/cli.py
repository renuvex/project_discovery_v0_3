"""Command line bridge used by the TypeScript interop tests. Reads a JSON job file, writes a JSON result file.

Never prints plaintext, keys or envelopes; stdout carries only counts, stderr only error codes.
Environment: SPIKE_DB_URL (scratch database), KEK_DIR (key directory outside the repository).
Usage: python cli.py decrypt|encrypt|reserve <in.json> <out.json>
"""
from __future__ import annotations

import base64
import json
import os
import sys

import psycopg

from envelope import CryptoError, DataContext, Encryptor, KekProvider, decrypt, reserve


def ctx_of(d: dict) -> DataContext:
    return DataContext(d["business"], d["connection"], d["record"], d["purpose"], d["dataType"])


def main() -> int:
    op, src, dst = sys.argv[1], sys.argv[2], sys.argv[3]
    job = json.loads(open(src, encoding="utf-8").read())
    keks = KekProvider(os.environ["KEK_DIR"])
    with psycopg.connect(os.environ["SPIKE_DB_URL"], autocommit=True, connect_timeout=5) as conn:
        results = []
        if op == "decrypt":
            for item in job["items"]:
                try:
                    pt = decrypt(conn, keks, ctx_of(item["ctx"]), item["env"])
                    results.append({"ok": True, "pt": base64.b64encode(pt).decode()})
                except CryptoError as e:
                    results.append({"ok": False, "code": e.code})
        elif op == "encrypt":
            enc = Encryptor(conn, keks, job["dek"], job.get("block", 64))
            for item in job["items"]:
                try:
                    results.append({"env": enc.encrypt(ctx_of(item["ctx"]), base64.b64decode(item["pt"]))})
                except CryptoError as e:
                    results.append({"code": e.code})
        elif op == "reserve":
            for _ in range(job["count"]):
                try:
                    v, s, e = reserve(conn, keks, job["dek"], job["block"])
                    results.append({"v": v, "start": s, "end": e})
                except CryptoError as e:
                    results.append({"code": e.code})
                    break
        else:
            print("UNKNOWN_OP", file=sys.stderr)
            return 2
    with open(dst, "w", encoding="utf-8") as f:
        json.dump({"results": results}, f)
    print(f"{op}: {len(results)}")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except CryptoError as e:
        print(e.code, file=sys.stderr)
        sys.exit(1)
