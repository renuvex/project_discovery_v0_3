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


def expect(c):
    return ("OK", c["beklenen"]) if "beklenen" in c else (c["kod"], None)


def result(fn):
    try:
        return ("OK", fn())
    except m.MoneyError as e:
        return (e.code, None)


@pytest.mark.parametrize("c", R["kucuk_birim"] + R["kucuk_birim_hata"], ids=lambda c: f'{c["tam"]} {c["para"]} {c.get("saglayici")}')
def test_kucuk_birim(c):
    assert result(lambda: m.from_minor_units(c["tam"], c["para"], c.get("saglayici"))) == expect(c)


@pytest.mark.parametrize("c", R["kucuk_birim_ters"], ids=lambda c: f'{c["tutar"]} {c["para"]} {c.get("saglayici")}')
def test_kucuk_birim_ters(c):
    assert result(lambda: m.to_minor_units(c["tutar"], c["para"], c.get("saglayici"))) == expect(c)


@pytest.mark.parametrize("c", R["olcek"], ids=lambda c: f'{c["tutar"]} {c["basamak"]} {c["mod"]}')
def test_olcek(c):
    assert result(lambda: m.round_to_scale(c["tutar"], c["basamak"], c["mod"])) == expect(c)


@pytest.mark.parametrize("c", R["politika"], ids=lambda c: f'{c["tutar"]} {c["para"]} {c["politika"]}')
def test_politika(c):
    assert result(lambda: m.round_by_policy(c["tutar"], c["para"], c["politika"])) == expect(c)


def test_iso_tek_kaynak():
    """D-032 a: geçerli kodlar ve basamaklar yalnız iso4217.json'dan; basamaksız güncel kodlar (fon, metal, test) geçersiz."""
    iso = json.loads((Path(__file__).resolve().parents[2] / "contracts" / "iso4217.json").read_text(encoding="utf-8"))
    current = {k: v for k, v in iso["guncel"].items() if isinstance(v, int)}
    assert m.MINOR == current
    assert m.CURRENCIES == set(current) | set(iso["tarihsel"])
    for k, v in iso["guncel"].items():
        if v is None:
            assert k not in m.CURRENCIES
    for k in iso["tarihsel"]:
        assert code(lambda k=k: m.round_money("1", k, "HALF_UP")) == "unverified_currency_scale"
    # Sağlayıcı istisnası yalnız ISO'da da bulunan kodlar için ve ISO'dan GERÇEKTEN farklı olmalı (gereksiz istisna yok).
    for p in m.PROVIDERS.values():
        for k, v in p["iso_disi"].items():
            assert k in current and current[k] != v


def test_kucuk_birim_gidis_donus_ozellik():
    """Rastgele tam sayılarla: to_minor(from_minor(x)) == x; bütün güncel kodlar ve sağlayıcı istisnaları."""
    import random
    rnd = random.Random(20261205)
    codes = sorted(m.MINOR)
    for _ in range(5000):
        cur = rnd.choice(codes)
        prov = rnd.choice([None, "adyen"])
        n = str(rnd.randint(-(10**28 - 1), 10**28 - 1))  # 28 basamağa kadar
        amt = m.from_minor_units(n, cur, prov)
        assert m.to_minor_units(amt, cur, prov) == n
