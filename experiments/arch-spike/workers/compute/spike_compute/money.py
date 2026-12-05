"""Para sözleşmesi (sürüm 1) — Python tarafı. TypeScript (services/ingest/src/money.ts) ile AYNI kurallar, AYNI sözleşme dosyaları.

- Kaynak sayı metni kanonik tutara çevrilir: üstel gösterim, sondaki sıfır ve '-0' kalmaz; sınır dışı değer reddedilir.
  Kaynak metin en çok 100 karakter, üs en çok ±100 (çok büyük üs bellek/işlemci tüketir).
- Toplama, çıkarma ve yuvarlamaya YALNIZ kanonik tutar girer (Decimal "1_0", Arapça rakam, boşluk gibi metinleri kabul eder).
- decimal modülünün varsayılan bağlamı 28 anlamlı basamaktır; 28 tam + 18 ondalık basamaklı tutarlar için yetmez. Bu yüzden
  bütün işlemler 64 basamaklı ayrı bir bağlamda yapılır (TypeScript tarafındaki Decimal örneğiyle aynı); decimal hataları
  MoneyError'a çevrilir.
- Yuvarlama yalnız geçerli modla ve yalnız izinli para birimlerinde yapılır (T15).
- Python re'de '$' sondaki satır sonundan önce de eşleşir; bu yüzden kalıplar her yerde fullmatch ile uygulanır ve sözleşme
  doğrulamasından önce tutar ayrıca denetlenir ("10\\n" jsonschema'dan geçebiliyordu).
"""
from __future__ import annotations

import json
import re
from decimal import ROUND_HALF_EVEN, ROUND_HALF_UP, Context, Decimal, DecimalException
from pathlib import Path

import jsonschema
from referencing import Registry, Resource

_CONTRACTS = Path(__file__).resolve().parents[3] / "contracts"
_money_schema = json.loads((_CONTRACTS / "money.schema.json").read_text(encoding="utf-8"))
_currency_schema = json.loads((_CONTRACTS / "currency.schema.json").read_text(encoding="utf-8"))
_minor_units = json.loads((_CONTRACTS / "currency-minor-units.json").read_text(encoding="utf-8"))
MINOR: dict[str, int] = _minor_units["basamak"]
ROUNDING_ALLOWED = frozenset(_minor_units["pilot_yuvarlama_izinli"])
CURRENCIES = frozenset(_currency_schema["enum"])
_AMOUNT_RE = re.compile(_money_schema["properties"]["amount"]["pattern"])
# Kaynak sayı metni: JSON sayı dilbilgisi (RFC 8259); TypeScript tarafındaki SOURCE_RE ile aynı. [0-9] yalnız ASCII.
_SOURCE_RE = re.compile(r"-?(0|[1-9][0-9]*)(\.[0-9]+)?(?:[eE]([+-]?[0-9]{1,5}))?")
MAX_SOURCE_LENGTH, MAX_EXPONENT = 100, 100
CTX = Context(prec=64, rounding=ROUND_HALF_EVEN, Emin=-999999, Emax=999999)

_registry = Registry().with_resource("currency.schema.json", Resource.from_contents(_currency_schema))
_validator = jsonschema.Draft202012Validator(_money_schema, registry=_registry)


class MoneyError(ValueError):
    def __init__(self, code: str, detail: str):
        super().__init__(f"{code}: {detail}")
        self.code = code


def _canonical(d: Decimal, what: str) -> str:
    if not d.is_finite():
        raise MoneyError("invalid_amount", what)
    if d.is_zero():
        s = "0"
    else:
        s = format(d, "f")
        if "." in s:
            s = s.rstrip("0").rstrip(".")
    if not _AMOUNT_RE.fullmatch(s):
        raise MoneyError("out_of_range", what)
    return s


def canonical_amount(source: str) -> str:
    m = _SOURCE_RE.fullmatch(source) if isinstance(source, str) and len(source) <= MAX_SOURCE_LENGTH else None
    if not m or (m.group(3) is not None and abs(int(m.group(3))) > MAX_EXPONENT):
        raise MoneyError("invalid_amount", repr(source[:40] if isinstance(source, str) else source))
    return _canonical(Decimal(source), source)


def _operand(a: object) -> Decimal:
    if not isinstance(a, str) or not _AMOUNT_RE.fullmatch(a):
        raise MoneyError("invalid_amount", repr(a))
    return Decimal(a)


def assert_money(value: dict) -> dict:
    """Hata kodu belirlenimlidir: önce para birimi, sonra tutar, sonra diğer alanlar (TypeScript ile aynı sıra)."""
    if isinstance(value, dict):
        cur = value.get("currency")
        if not (isinstance(cur, str) and cur in CURRENCIES):
            raise MoneyError("invalid_currency", repr(cur))
        amt = value.get("amount")
        if not (isinstance(amt, str) and _AMOUNT_RE.fullmatch(amt)):
            raise MoneyError("invalid_amount", repr(amt))
    errors = list(_validator.iter_errors(value))
    if errors:
        path = "/".join(str(p) for p in errors[0].absolute_path)
        raise MoneyError("invalid_money", f"{path} {errors[0].message}")
    return value


def money(source: str, currency: str) -> dict:
    return assert_money({"amount": canonical_amount(source), "currency": currency})


def _guard(fn, what: str) -> str:
    try:
        return _canonical(fn(), what)
    except DecimalException as e:  # taşma vb. decimal hataları sözleşme hatasına çevrilir
        raise MoneyError("out_of_range", what) from e


def add(a: str, b: str) -> str:
    x, y = _operand(a), _operand(b)
    return _guard(lambda: CTX.add(x, y), f"{a} + {b}")


def sub(a: str, b: str) -> str:
    x, y = _operand(a), _operand(b)
    return _guard(lambda: CTX.subtract(x, y), f"{a} - {b}")


_MODES = {"HALF_UP": ROUND_HALF_UP, "HALF_EVEN": ROUND_HALF_EVEN}


def round_money(amount: str, currency: str, mode: str) -> str:
    if not isinstance(mode, str) or mode not in _MODES:
        raise MoneyError("invalid_mode", repr(mode))
    if not isinstance(currency, str) or currency not in CURRENCIES or currency not in MINOR:
        raise MoneyError("invalid_currency", repr(currency))
    if currency not in ROUNDING_ALLOWED:
        raise MoneyError("unverified_currency_scale", currency)
    x = _operand(amount)
    q = Decimal(1).scaleb(-MINOR[currency], CTX)
    return _guard(lambda: x.quantize(q, rounding=_MODES[mode], context=CTX), f"round({amount}, {currency}, {mode})")
