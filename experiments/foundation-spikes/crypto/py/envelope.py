"""Envelope encryption spike, Python side (format v1, identical to ../src/envelope.ts).

Standard primitives only: AES-256-GCM from the `cryptography` package (AESGCM). Errors carry codes only.
"""
from __future__ import annotations

import base64
import json
import os
import re
from dataclasses import dataclass
from pathlib import Path

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ID = re.compile(r"^[A-Za-z0-9._:-]{1,128}$")


class CryptoError(Exception):
    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


@dataclass(frozen=True)
class DataContext:
    business: str
    connection: str | None
    record: str
    purpose: str
    data_type: str


def _check(value: str, field: str) -> None:
    if not isinstance(value, str) or not ID.fullmatch(value):
        raise CryptoError(f"INVALID_{field.upper()}")


def _json(items: list) -> bytes:
    return json.dumps(items, separators=(",", ":"), ensure_ascii=False).encode("utf-8")


def data_aad(ctx: DataContext) -> bytes:
    _check(ctx.business, "business")
    if ctx.connection is not None:
        _check(ctx.connection, "connection")
    _check(ctx.record, "record")
    _check(ctx.purpose, "purpose")
    _check(ctx.data_type, "data_type")
    return _json(["env-v1", ctx.business, ctx.connection, ctx.record, ctx.purpose, ctx.data_type])


def dek_aad(dek_id: str, dek_version: int, business: str, kek_id: str, kek_version: int) -> bytes:
    for value, field in ((dek_id, "dek"), (business, "business"), (kek_id, "kek")):
        _check(value, field)
    return _json(["dek-v1", dek_id, dek_version, business, kek_id, kek_version])


def seal(key: bytes, plaintext: bytes, aad: bytes) -> dict:
    if len(key) != 32:
        raise CryptoError("INVALID_KEY_LENGTH")
    iv = os.urandom(12)
    out = AESGCM(key).encrypt(iv, plaintext, aad)  # ciphertext || 16-byte tag
    return {"iv": base64.b64encode(iv).decode(), "ct": base64.b64encode(out[:-16]).decode(),
            "tag": base64.b64encode(out[-16:]).decode()}


def open_(key: bytes, parts: dict, aad: bytes) -> bytes:
    if len(key) != 32:
        raise CryptoError("INVALID_KEY_LENGTH")
    try:
        iv = base64.b64decode(parts["iv"], validate=True)
        tag = base64.b64decode(parts["tag"], validate=True)
        ct = base64.b64decode(parts["ct"], validate=True)
    except (KeyError, ValueError):
        raise CryptoError("DECRYPT_FAILED") from None
    if len(iv) != 12 or len(tag) != 16:
        raise CryptoError("DECRYPT_FAILED")
    try:
        return AESGCM(key).decrypt(iv, ct + tag, aad)
    except InvalidTag:
        raise CryptoError("DECRYPT_FAILED") from None


class KekProvider:
    def __init__(self, directory: str | Path):
        self.dir = Path(directory)

    def get(self, kek_id: str, version: int) -> bytes:
        if not isinstance(kek_id, str) or not ID.fullmatch(kek_id) or not isinstance(version, int):
            raise CryptoError("INVALID_KEK")
        p = self.dir / f"kek-{kek_id}-v{version}.key"
        if not p.exists():
            raise CryptoError("KEY_UNAVAILABLE")
        return base64.b64decode(p.read_text().strip())


def _load_dek(conn, keks: KekProvider, dek_id: str, version: int) -> tuple[bytearray, dict]:
    row = conn.execute(
        "select dek_id, version, business, kek_id, kek_version, wrapped, state from dek where dek_id = %s and version = %s",
        (dek_id, version)).fetchone()
    if row is None:
        raise CryptoError("DEK_NOT_FOUND")
    rec = dict(zip(("dek_id", "version", "business", "kek_id", "kek_version", "wrapped", "state"), row))
    if rec["state"] == "revoked":
        raise CryptoError("DEK_REVOKED")
    key = open_(keks.get(rec["kek_id"], rec["kek_version"]), rec["wrapped"],
                dek_aad(rec["dek_id"], rec["version"], rec["business"], rec["kek_id"], rec["kek_version"]))
    return bytearray(key), rec


def _check_block(block) -> None:
    if not isinstance(block, int) or isinstance(block, bool) or block < 1:
        raise CryptoError("INVALID_BLOCK")


def reserve(conn, dek_id: str, block: int) -> tuple[int, int, int]:
    _check_block(block)
    row = conn.execute(
        "update dek set uses_reserved = uses_reserved + %s where dek_id = %s and state = 'active' "
        "and %s > 0 and uses_reserved + %s <= max_uses returning version, uses_reserved",
        (block, dek_id, block, block)).fetchone()
    if row is None:
        raise CryptoError("DEK_EXHAUSTED")
    version, end = row
    return version, end - block, end


class Encryptor:
    def __init__(self, conn, keks: KekProvider, dek_id: str, block: int = 64):
        _check_block(block)
        self.conn, self.keks, self.dek_id, self.block = conn, keks, dek_id, block
        self.left = 0
        self.version = 0

    def encrypt(self, ctx: DataContext, plaintext: bytes) -> dict:
        if self.left <= 0:
            self.version, start, end = reserve(self.conn, self.dek_id, self.block)
            self.left = end - start
        self.left -= 1  # claim before use (this class is not shared between threads)
        version = self.version
        key, rec = _load_dek(self.conn, self.keks, self.dek_id, version)
        try:
            if rec["state"] != "active":
                self.left = 0
                raise CryptoError("DEK_NOT_ACTIVE")
            if rec["business"] != ctx.business:
                raise CryptoError("DEK_BUSINESS_MISMATCH")
            return {"v": 1, "alg": "A256GCM", "dek": self.dek_id, "dv": version,
                    **seal(bytes(key), plaintext, data_aad(ctx))}
        finally:
            key[:] = b"\x00" * len(key)


def decrypt(conn, keks: KekProvider, ctx: DataContext, env: dict) -> bytes:
    if env.get("v") != 1 or env.get("alg") != "A256GCM":
        raise CryptoError("UNSUPPORTED_FORMAT")
    key, rec = _load_dek(conn, keks, env["dek"], env["dv"])
    try:
        if rec["business"] != ctx.business:
            raise CryptoError("DEK_BUSINESS_MISMATCH")
        return open_(bytes(key), env, data_aad(ctx))
    finally:
        key[:] = b"\x00" * len(key)
