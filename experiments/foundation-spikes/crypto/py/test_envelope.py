"""Python-side checks of the envelope format without a database (AAD binding, tampering, canonical AAD bytes)."""
import base64
import os

import pytest

from envelope import CryptoError, DataContext, data_aad, dek_aad, open_, seal


def ctx(**over):
    base = dict(business="biz-A", connection="conn-1", record="rec-1", purpose="ikas.client_secret", data_type="credential")
    base.update(over)
    return DataContext(**base)


def test_canonical_aad_matches_the_typescript_encoding():
    # Same bytes as JSON.stringify(["env-v1","biz-A","conn-1","rec-1","ikas.client_secret","credential"]).
    assert data_aad(ctx()) == b'["env-v1","biz-A","conn-1","rec-1","ikas.client_secret","credential"]'
    assert data_aad(ctx(connection=None)) == b'["env-v1","biz-A",null,"rec-1","ikas.client_secret","credential"]'
    assert dek_aad("dek-1", 2, "biz-A", "kek-main", 3) == b'["dek-v1","dek-1",2,"biz-A","kek-main",3]'


@pytest.mark.parametrize("over", [dict(business="biz-B"), dict(connection="conn-2"), dict(connection=None),
                                  dict(record="rec-2"), dict(purpose="other"), dict(data_type="totp_seed")])
def test_wrong_context_is_rejected(over):
    key = os.urandom(32)
    parts = seal(key, b"synthetic", data_aad(ctx()))
    with pytest.raises(CryptoError) as e:
        open_(key, parts, data_aad(ctx(**over)))
    assert e.value.code == "DECRYPT_FAILED"


@pytest.mark.parametrize("field", ["iv", "ct", "tag"])
def test_tampered_fields_are_rejected(field):
    key = os.urandom(32)
    parts = seal(key, b"synthetic-plaintext", data_aad(ctx()))
    raw = bytearray(base64.b64decode(parts[field]))
    raw[0] ^= 1
    with pytest.raises(CryptoError) as e:
        open_(key, {**parts, field: base64.b64encode(bytes(raw)).decode()}, data_aad(ctx()))
    assert e.value.code == "DECRYPT_FAILED"


def test_identifiers_outside_the_allowed_set_are_rejected_before_encryption():
    with pytest.raises(CryptoError):
        data_aad(ctx(record='rec","x'))


def test_each_encryption_uses_a_fresh_96_bit_iv():
    key = os.urandom(32)
    ivs = {seal(key, b"x", b"a")["iv"] for _ in range(1000)}
    assert len(ivs) == 1000 and all(len(base64.b64decode(i)) == 12 for i in ivs)


def test_reservation_refuses_a_connection_inside_a_transaction():
    from envelope import KekProvider, reserve

    class Info:
        def __init__(self, status):
            self.transaction_status = status

    class Conn:
        def __init__(self, autocommit, status):
            self.autocommit, self.info = autocommit, Info(status)

        def execute(self, *a):
            raise AssertionError("must not reach the database")

    for conn in (Conn(False, 0), Conn(True, 2), Conn(True, 1)):  # not autocommit; in transaction; active
        with pytest.raises(CryptoError) as e:
            reserve(conn, KekProvider("."), "dek-x", 8)
        assert e.value.code == "RESERVATION_NOT_DURABLE"
