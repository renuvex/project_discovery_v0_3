"""Python tarafının kendi referans testi (aynı contracts/money-reference-cases.json; hata kodları dahil).
Çalıştırma: uv run pytest tests_money.py"""
import json
import time
from pathlib import Path

import pytest

from spike_compute import money as m

R = json.loads((Path(__file__).resolve().parents[2] / "contracts" / "money-reference-cases.json").read_text(encoding="utf-8"))


def code(fn):
    try:
        fn()
        return "OK"
    except m.MoneyError as e:
        return e.code


@pytest.mark.parametrize("c", R["kanonik"], ids=lambda c: c["kaynak"])
def test_kanonik(c):
    assert m.canonical_amount(c["kaynak"]) == c["beklenen"]


@pytest.mark.parametrize("c", R["gecersiz_tutar"], ids=lambda c: repr(c["kaynak"])[:30])
def test_gecersiz_tutar(c):
    assert code(lambda: m.canonical_amount(c["kaynak"])) == c["kod"]


@pytest.mark.parametrize("c", R["para_birimi"]["gecersiz"])
def test_gecersiz_para(c):
    assert code(lambda: m.money("1", c)) == "invalid_currency"


@pytest.mark.parametrize("v", R["gecersiz_islenen"]["degerler"], ids=repr)
def test_gecersiz_islenen(v):
    assert code(lambda: m.add(v, "1")) == "invalid_amount"
    assert code(lambda: m.round_money(v, "TRY", "HALF_UP")) == "invalid_amount"


@pytest.mark.parametrize("md", R["gecersiz_mod"], ids=repr)
def test_gecersiz_mod(md):
    assert code(lambda: m.round_money("1", "TRY", md)) == "invalid_mode"


@pytest.mark.parametrize("c", R["gecersiz_ham_para"], ids=lambda c: json.dumps(c["deger"]))
def test_gecersiz_ham_para(c):
    assert code(lambda: m.assert_money(c["deger"])) == c["kod"]


@pytest.mark.parametrize("c", R["yuvarlama_hata"], ids=lambda c: f'{c["tutar"]} {c["para"]}')
def test_yuvarlama_hata(c):
    assert code(lambda: m.round_money(c["tutar"], c["para"], c["mod"])) == c["kod"]


@pytest.mark.parametrize("c", R["aritmetik"], ids=lambda c: f'{c["a"]} {c["islem"]} {c["b"]}')
def test_aritmetik(c):
    try:
        g = m.add(c["a"], c["b"]) if c["islem"] == "topla" else m.sub(c["a"], c["b"])
    except m.MoneyError:
        g = "TASMA"
    assert g == c["beklenen"]


@pytest.mark.parametrize("c", R["yuvarlama"], ids=lambda c: f'{c["tutar"]} {c["para"]} {c["mod"]}')
def test_yuvarlama(c):
    assert m.round_money(c["tutar"], c["para"], c["mod"]) == c["beklenen"]


def test_buyuk_us_hizli_reddedilir():
    t0 = time.perf_counter()
    assert code(lambda: m.canonical_amount("1e99999999")) == "invalid_amount"
    assert time.perf_counter() - t0 < 0.05
