"""Para sözleşmesi (sürüm 1) — Python tarafı. TypeScript (services/ingest/src/money.ts) ile AYNI kurallar, AYNI sözleşme dosyaları.

- Kaynak sayı metni kanonik tutara çevrilir: üstel gösterim, sondaki sıfır ve '-0' kalmaz; sınır dışı değer reddedilir.
  Kaynak metin en çok 100 karakter, üs en çok ±100 (çok büyük üs bellek/işlemci tüketir).
- Toplama, çıkarma ve yuvarlamaya YALNIZ kanonik tutar girer (Decimal "1_0", Arapça rakam, boşluk gibi metinleri kabul eder).
- add/sub yalnız TUTAR aritmetiğidir, para birimine bakmaz; finansal hesap para birimi uyumunu ayrıca zorunlu kılar
  (farklı para birimi doğrulanmış dönüşüm olmadan birleşmez; para tipi sözleşmesi kural 5).
- decimal modülünün varsayılan bağlamı 28 anlamlı basamaktır; 28 tam + 18 ondalık basamaklı tutarlar için yetmez. Bu yüzden
  bütün işlemler 64 basamaklı ayrı bir bağlamda yapılır (TypeScript tarafındaki Decimal örneğiyle aynı); decimal hataları
  MoneyError'a çevrilir.
- Para birimi ve küçük birim basamağı yalnız resmî ISO 4217 anlık görüntüsünden (D-032 a); tarihsel kodda basamak
  olmadığından yuvarlama reddedilir. Yuvarlama yalnız açıkça seçilen geçerli modla; bağlam politikası rounding-policies.json.
- Sağlayıcı yok = None (JSON null); metin olmayan sağlayıcı invalid_provider. Ölçek JSON'da 2.0 gibi tam değerli sayı
  olabilir (JavaScript 2.0 ile 2'yi ayırmaz); kesirli değer ve bool reddedilir.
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
# Küçük birim basamağı yalnız ISO 4217 güncel listesinden (D-032); tarihsel kodlarda basamak yok -> yuvarlama reddedilir.
MINOR: dict[str, int] = json.loads((_CONTRACTS / "currency-minor-units.json").read_text(encoding="utf-8"))["basamak"]
PROVIDERS: dict = json.loads((_CONTRACTS / "provider-minor-units.json").read_text(encoding="utf-8"))["saglayicilar"]
POLICIES: dict = json.loads((_CONTRACTS / "rounding-policies.json").read_text(encoding="utf-8"))["politikalar"]
_INT_RE = re.compile(r"-?(0|[1-9][0-9]{0,45})")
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


def _check_mode(mode):
    if not isinstance(mode, str) or mode not in _MODES:
        raise MoneyError("invalid_mode", repr(mode))
    return _MODES[mode]


def minor_digits(currency: str, provider: str | None = None) -> int:
    """Para biriminin (veya verilmişse sağlayıcının belgelediği) küçük birim basamağı. Tarihsel kodda basamak yoktur."""
    if not isinstance(currency, str) or currency not in CURRENCIES:
        raise MoneyError("invalid_currency", repr(currency))
    if provider is not None:
        if not isinstance(provider, str) or provider not in PROVIDERS:
            raise MoneyError("invalid_provider", repr(provider))
        override = PROVIDERS[provider]["iso_disi"]
        if currency in override:
            return override[currency]
    if currency not in MINOR:
        raise MoneyError("unverified_currency_scale", currency)
    return MINOR[currency]


def round_to_scale(amount: str, digits: int, mode: str) -> str:
    """Açık bir ölçeğe yuvarlar (ör. dış sistemin hassasiyet sınırı). D-032 c."""
    rounding = _check_mode(mode)
    if isinstance(digits, float) and digits.is_integer():
        digits = int(digits)
    if not isinstance(digits, int) or isinstance(digits, bool) or digits < 0 or digits > 18:
        raise MoneyError("invalid_scale", repr(digits))
    x = _operand(amount)
    q = Decimal(1).scaleb(-digits, CTX)
    return _guard(lambda: x.quantize(q, rounding=rounding, context=CTX), f"round_to_scale({amount}, {digits}, {mode})")


def from_minor_units(integer: str, currency: str, provider: str | None = None) -> str:
    """Sağlayıcının en küçük birim TAM SAYISINI kanonik tutara çevirir. D-032 b."""
    if not isinstance(integer, str) or not _INT_RE.fullmatch(integer):
        raise MoneyError("invalid_amount", repr(integer))
    digits = minor_digits(currency, provider)
    return _guard(lambda: Decimal(integer).scaleb(-digits, CTX), f"from_minor_units({integer}, {currency})")


def to_minor_units(amount: str, currency: str, provider: str | None = None) -> str:
    """Kanonik tutarı sağlayıcının en küçük birim tam sayısına çevirir; basamak sığmazsa sessizce yuvarlamaz, hata verir."""
    x = _operand(amount)
    digits = minor_digits(currency, provider)
    places = max(0, -x.as_tuple().exponent)  # kanonik tutarda sondaki sıfır yok: üs = ondalık basamak sayısı
    if places > digits:
        raise MoneyError("scale_exceeded", f"{amount} {currency} ({digits} basamak)")
    r = x.scaleb(digits, CTX)
    return "0" if r.is_zero() else format(r.quantize(Decimal(1), context=CTX), "f")


def round_by_policy(amount: str, currency: str, policy_id: str) -> str:
    """Bağlama göre seçilen yuvarlama politikası; kararı verilmemiş politika hata verir. D-032 d."""
    if not isinstance(policy_id, str) or policy_id not in POLICIES:
        raise MoneyError("invalid_policy", repr(policy_id))
    p = POLICIES[policy_id]
    if p.get("durum") != "dogrulandi" or not p.get("mod"):
        raise MoneyError("undecided_rounding_policy", policy_id)
    if p.get("olcek") != "para_birimi" or not isinstance(p.get("para_birimleri"), list):
        raise MoneyError("invalid_policy", f"{policy_id}: desteklenmeyen ölçek veya para birimi listesi yok")
    if not isinstance(currency, str) or currency not in CURRENCIES:
        raise MoneyError("invalid_currency", repr(currency))
    if currency not in p["para_birimleri"]:
        raise MoneyError("policy_currency_mismatch", f"{policy_id}: {currency}")
    return round_money(amount, currency, p["mod"])


def round_money(amount: str, currency: str, mode: str) -> str:
    rounding = _check_mode(mode)
    digits = minor_digits(currency)
    x = _operand(amount)
    q = Decimal(1).scaleb(-digits, CTX)
    return _guard(lambda: x.quantize(q, rounding=rounding, context=CTX), f"round({amount}, {currency}, {mode})")
