// Para sözleşmesi (sürüm 1) — TypeScript tarafı. Kural kaynağı: contracts/money.schema.json, currency-minor-units.json.
// Python tarafı (workers/compute/spike_compute/money.py) AYNI kuralları uygular; ortak örnekler contracts/money-reference-cases.json.
// - Kaynak sayı metni KANONİK tutara çevrilir: üstel gösterim, sondaki sıfır ve '-0' kalmaz; sınır dışı değer reddedilir.
//   Kaynak metin en çok 100 karakter, üs en çok ±100: "1e99999999" gibi bir değer işçiyi saniyelerce kilitliyordu.
// - Toplama, çıkarma ve yuvarlamaya YALNIZ kanonik tutar girer (decimal.js "0x10" ve "1_0" gibi metinleri sessizce kabul eder).
// - Aritmetik ayrı bir Decimal örneğiyle yapılır: decimal.js'nin varsayılan 20 anlamlı basamağı büyük tutarları sessizce
//   yuvarlar (ör. 99999999999999999999.99 + 0.01); burada 64 basamak kullanılır ve sonuç yine sözleşmeyle denetlenir.
// - Yuvarlama yalnız açıkça seçilen geçerli modla ve yalnız izinli para birimlerinde yapılır (T15); kural modu D-004'tür.
import { readFileSync } from "node:fs";
import DecimalLib from "decimal.js";
import Ajv2020 from "ajv/dist/2020.js";
import { LosslessNumber } from "lossless-json";
import type { Money, CurrencyCode } from "./generated/money.ts";

const contract = (f: string) => JSON.parse(readFileSync(new URL(`../../../contracts/${f}`, import.meta.url), "utf8"));
const moneySchema = contract("money.schema.json");
const currencySchema = contract("currency.schema.json");
const minorUnits = contract("currency-minor-units.json");
const MINOR: Record<string, number> = minorUnits.basamak;
const ROUNDING_ALLOWED = new Set<string>(minorUnits.pilot_yuvarlama_izinli);
const CURRENCIES = new Set<string>(currencySchema.enum);
const AMOUNT_RE = new RegExp(moneySchema.properties.amount.pattern);
// Kaynak sayı metni: JSON sayı dilbilgisi (RFC 8259); üs en çok 5 karakter (önde sıfır olabilir), değeri ±100 ile sınırlı.
const SOURCE_RE = /^-?(0|[1-9][0-9]*)(\.[0-9]+)?(?:[eE]([+-]?[0-9]{1,5}))?$/;
const MAX_SOURCE_LENGTH = 100, MAX_EXPONENT = 100;

export const D = DecimalLib.clone({ precision: 64, rounding: DecimalLib.ROUND_HALF_EVEN, toExpNeg: -100, toExpPos: 100 });
type Dec = InstanceType<typeof D>;

const ajv = new Ajv2020({ allErrors: true, strict: true });
ajv.addSchema(currencySchema);
const validateMoney = ajv.compile<Money>(moneySchema);

export type MoneyErrorCode =
  | "invalid_amount" | "out_of_range" | "invalid_currency" | "invalid_money" | "invalid_mode" | "unverified_currency_scale";
// Hata kodu merkezi dil sistemindeki mesaja bağlanır (D-024); kullanıcıya ayrıntı değil kod gider.
export class MoneyError extends Error {
  readonly code: MoneyErrorCode;
  constructor(code: MoneyErrorCode, detail: string) {
    super(`${code}: ${detail}`);
    this.code = code;
  }
}

function toCanonical(d: Dec, what: string): string {
  if (!d.isFinite()) throw new MoneyError("invalid_amount", what);
  const s = d.isZero() ? "0" : d.toFixed();
  if (!AMOUNT_RE.test(s)) throw new MoneyError("out_of_range", what);
  return s;
}

/** Kaynağın gönderdiği sayı metnini (veya kayıpsız okunmuş sayıyı) kanonik tutara çevirir; uymazsa hata fırlatır. */
export function canonicalAmount(source: string | LosslessNumber): string {
  const text = source instanceof LosslessNumber ? source.value : source;
  const m = typeof text === "string" && text.length <= MAX_SOURCE_LENGTH ? SOURCE_RE.exec(text) : null;
  if (!m || (m[3] !== undefined && Math.abs(Number(m[3])) > MAX_EXPONENT)) {
    throw new MoneyError("invalid_amount", JSON.stringify(typeof text === "string" ? text.slice(0, 40) : text));
  }
  return toCanonical(new D(text), text);
}

/** Toplama/çıkarma/yuvarlamaya giren her tutar kanonik olmak zorundadır. */
function operand(a: unknown): Dec {
  if (typeof a !== "string" || !AMOUNT_RE.test(a)) throw new MoneyError("invalid_amount", JSON.stringify(a));
  return new D(a);
}

/** Ham değeri sözleşmeye göre denetler. Hata kodu belirlenimlidir: önce para birimi, sonra tutar, sonra diğer alanlar. */
export function assertMoney(value: unknown): Money {
  const v = value as Record<string, unknown> | null;
  if (v && typeof v === "object" && !(typeof v.currency === "string" && CURRENCIES.has(v.currency))) {
    throw new MoneyError("invalid_currency", JSON.stringify(v.currency));
  }
  if (v && typeof v === "object" && !(typeof v.amount === "string" && AMOUNT_RE.test(v.amount))) {
    throw new MoneyError("invalid_amount", JSON.stringify(v.amount));
  }
  if (!validateMoney(value)) {
    const e = validateMoney.errors?.[0];
    throw new MoneyError("invalid_money", `${e?.instancePath} ${e?.message}`);
  }
  return value;
}

export function money(source: string | LosslessNumber, currency: string): Money {
  return assertMoney({ amount: canonicalAmount(source), currency });
}

export function add(a: string, b: string): string { return toCanonical(operand(a).plus(operand(b)), `${a} + ${b}`); }
export function sub(a: string, b: string): string { return toCanonical(operand(a).minus(operand(b)), `${a} - ${b}`); }

export type RoundingMode = "HALF_UP" | "HALF_EVEN";
const MODES: Record<string, DecimalLib.Rounding> = { HALF_UP: DecimalLib.ROUND_HALF_UP, HALF_EVEN: DecimalLib.ROUND_HALF_EVEN };

/** Para biriminin küçük birim basamağına yuvarlar. HALF_UP: eşitlikte sıfırdan uzağa; HALF_EVEN: eşitlikte çifte. */
export function roundMoney(amount: string, currency: CurrencyCode | string, mode: RoundingMode): string {
  if (typeof mode !== "string" || !Object.hasOwn(MODES, mode)) throw new MoneyError("invalid_mode", String(mode));
  if (typeof currency !== "string" || !CURRENCIES.has(currency) || !Object.hasOwn(MINOR, currency)) {
    throw new MoneyError("invalid_currency", String(currency));
  }
  if (!ROUNDING_ALLOWED.has(currency)) throw new MoneyError("unverified_currency_scale", currency);
  return toCanonical(operand(amount).toDecimalPlaces(MINOR[currency], MODES[mode]), `round(${amount}, ${currency}, ${mode})`);
}
