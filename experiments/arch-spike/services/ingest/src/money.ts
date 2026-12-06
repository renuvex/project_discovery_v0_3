// Para sözleşmesi (sürüm 1) — TypeScript tarafı. Kural kaynağı: contracts/money.schema.json, currency-minor-units.json.
// Python tarafı (workers/compute/spike_compute/money.py) AYNI kuralları uygular; ortak örnekler contracts/money-reference-cases.json.
// - Kaynak sayı metni KANONİK tutara çevrilir: üstel gösterim, sondaki sıfır ve '-0' kalmaz; sınır dışı değer reddedilir.
//   Kaynak metin en çok 100 karakter, üs en çok ±100: "1e99999999" gibi bir değer işçiyi saniyelerce kilitliyordu.
// - Toplama, çıkarma ve yuvarlamaya YALNIZ kanonik tutar girer (decimal.js "0x10" ve "1_0" gibi metinleri sessizce kabul eder).
// - add/sub yalnız TUTAR aritmetiğidir, para birimine bakmaz; finansal hesap para birimi uyumunu ayrıca zorunlu kılar
//   (farklı para birimi doğrulanmış dönüşüm olmadan birleşmez; para tipi sözleşmesi kural 5).
// - Aritmetik ayrı bir Decimal örneğiyle yapılır: decimal.js'nin varsayılan 20 anlamlı basamağı büyük tutarları sessizce
//   yuvarlar (ör. 99999999999999999999.99 + 0.01); burada 64 basamak kullanılır ve sonuç yine sözleşmeyle denetlenir.
// - Para birimi ve küçük birim basamağı yalnız resmî ISO 4217 anlık görüntüsünden (contracts/iso4217.json, D-032 a).
// - Yuvarlama yalnız açıkça seçilen geçerli modla yapılır; bağlama göre kural rounding-policies.json'dadır (D-032 d, karar D-004).
import { readFileSync } from "node:fs";
import DecimalLib from "decimal.js";
import Ajv2020 from "ajv/dist/2020.js";
import { LosslessNumber } from "lossless-json";
import type { Money, CurrencyCode } from "./generated/money.ts";

const contract = (f: string) => JSON.parse(readFileSync(new URL(`../../../contracts/${f}`, import.meta.url), "utf8"));
const moneySchema = contract("money.schema.json");
const currencySchema = contract("currency.schema.json");
// Küçük birim basamağı yalnız ISO 4217 güncel listesinden (D-032); tarihsel kodlarda basamak yok → yuvarlama reddedilir.
const MINOR: Record<string, number> = contract("currency-minor-units.json").basamak;
const PROVIDERS: Record<string, { iso_disi: Record<string, number> }> = contract("provider-minor-units.json").saglayicilar;
const POLICIES: Record<string, { durum: string; mod?: string; olcek?: string; para_birimleri?: string[] }> = contract("rounding-policies.json").politikalar;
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
  | "invalid_amount" | "out_of_range" | "invalid_currency" | "invalid_money" | "invalid_mode" | "unverified_currency_scale"
  | "invalid_provider" | "scale_exceeded" | "invalid_scale" | "invalid_policy" | "undecided_rounding_policy"
  | "policy_currency_mismatch";
// Hata kodu merkezi dil sistemindeki mesaja bağlanır (D-024); kullanıcıya ayrıntı değil kod gider.
export class MoneyError extends Error {
  readonly code: MoneyErrorCode;
  constructor(code: MoneyErrorCode, detail: string) {
    super(`${code}: ${detail}`);
    this.code = code;
  }
}

// Hata mesajı için güvenli tanım: String() kendi "toString" anahtarı olan JSON nesnesinde TypeError fırlatır; hata kodu
// yerine ham istisna çıkmasın (Python ile aynı kod) diye JSON.stringify kullanılır, o da başarısız olursa yalnız tür yazılır.
function describe(x: unknown): string {
  try { return JSON.stringify(x) ?? typeof x; } catch { return typeof x; }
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
    throw new MoneyError("invalid_amount", describe(typeof text === "string" ? text.slice(0, 40) : text));
  }
  return toCanonical(new D(text), text);
}

/** Toplama/çıkarma/yuvarlamaya giren her tutar kanonik olmak zorundadır. */
function operand(a: unknown): Dec {
  if (typeof a !== "string" || !AMOUNT_RE.test(a)) throw new MoneyError("invalid_amount", describe(a));
  return new D(a);
}

/** Ham değeri sözleşmeye göre denetler. Hata kodu belirlenimlidir: önce para birimi, sonra tutar, sonra diğer alanlar. */
export function assertMoney(value: unknown): Money {
  const v = value as Record<string, unknown> | null;
  if (v && typeof v === "object" && !(typeof v.currency === "string" && CURRENCIES.has(v.currency))) {
    throw new MoneyError("invalid_currency", describe(v.currency));
  }
  if (v && typeof v === "object" && !(typeof v.amount === "string" && AMOUNT_RE.test(v.amount))) {
    throw new MoneyError("invalid_amount", describe(v.amount));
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

function checkMode(mode: unknown): DecimalLib.Rounding {
  if (typeof mode !== "string" || !Object.hasOwn(MODES, mode)) throw new MoneyError("invalid_mode", describe(mode));
  return MODES[mode];
}

/** Para biriminin (veya verilmişse sağlayıcının belgelediği) küçük birim basamağı. Tarihsel kodda basamak yoktur. */
// Sağlayıcı yok = undefined veya null (JSON null; Python None ile aynı); metin olmayan sağlayıcı reddedilir.
export function minorDigits(currency: string, provider?: string | null): number {
  if (typeof currency !== "string" || !CURRENCIES.has(currency)) throw new MoneyError("invalid_currency", describe(currency));
  if (provider !== undefined && provider !== null) {
    if (typeof provider !== "string" || !Object.hasOwn(PROVIDERS, provider)) throw new MoneyError("invalid_provider", describe(provider));
    const override = PROVIDERS[provider].iso_disi;
    if (Object.hasOwn(override, currency)) return override[currency];
  }
  if (!Object.hasOwn(MINOR, currency)) throw new MoneyError("unverified_currency_scale", currency);
  return MINOR[currency];
}

/** Açık bir ölçeğe (ondalık basamak sayısına) yuvarlar; ör. dış sistemin hassasiyet sınırı (Google Money: 9). D-032 c. */
export function roundToScale(amount: string, digits: number, mode: RoundingMode): string {
  const m = checkMode(mode);
  if (!Number.isInteger(digits) || digits < 0 || digits > 18) throw new MoneyError("invalid_scale", describe(digits));
  return toCanonical(operand(amount).toDecimalPlaces(digits, m), `roundToScale(${amount}, ${digits}, ${mode})`);
}

/** Sağlayıcının en küçük birim TAM SAYISINI kanonik tutara çevirir (ör. Adyen ISK 1000 → 10). D-032 b. */
export function fromMinorUnits(integer: string, currency: string, provider?: string | null): string {
  if (typeof integer !== "string" || !/^-?(0|[1-9][0-9]{0,45})$/.test(integer)) throw new MoneyError("invalid_amount", describe(integer));
  const digits = minorDigits(currency, provider);
  return toCanonical(new D(integer).div(new D(10).pow(digits)), `fromMinorUnits(${integer}, ${currency})`);
}

/** Kanonik tutarı sağlayıcının en küçük birim tam sayısına çevirir; basamak sığmazsa SESSİZCE YUVARLAMAZ, hata verir. */
export function toMinorUnits(amount: string, currency: string, provider?: string | null): string {
  const d = operand(amount);
  const digits = minorDigits(currency, provider);
  if (d.decimalPlaces() > digits) throw new MoneyError("scale_exceeded", `${amount} ${currency} (${digits} basamak)`);
  const r = d.times(new D(10).pow(digits));
  return r.isZero() ? "0" : r.toFixed(0);
}

/** Bağlama göre seçilen yuvarlama politikası (contracts/rounding-policies.json). Kararı verilmemiş politika hata verir. D-032 d. */
export function roundByPolicy(amount: string, currency: string, policyId: string): string {
  if (typeof policyId !== "string" || !Object.hasOwn(POLICIES, policyId)) throw new MoneyError("invalid_policy", describe(policyId));
  const p = POLICIES[policyId];
  if (p.durum !== "dogrulandi" || !p.mod) throw new MoneyError("undecided_rounding_policy", policyId);
  if (p.olcek !== "para_birimi" || !Array.isArray(p.para_birimleri)) {
    throw new MoneyError("invalid_policy", `${policyId}: desteklenmeyen ölçek veya para birimi listesi yok`);
  }
  if (typeof currency !== "string" || !CURRENCIES.has(currency)) throw new MoneyError("invalid_currency", describe(currency));
  if (!p.para_birimleri.includes(currency)) throw new MoneyError("policy_currency_mismatch", `${policyId}: ${currency}`);
  return roundMoney(amount, currency, p.mod as RoundingMode);
}

/** Para biriminin küçük birim basamağına yuvarlar. HALF_UP: eşitlikte sıfırdan uzağa; HALF_EVEN: eşitlikte çifte. */
export function roundMoney(amount: string, currency: CurrencyCode | string, mode: RoundingMode): string {
  const m = checkMode(mode);
  const digits = minorDigits(currency);
  return toCanonical(operand(amount).toDecimalPlaces(digits, m), `round(${amount}, ${currency}, ${mode})`);
}
