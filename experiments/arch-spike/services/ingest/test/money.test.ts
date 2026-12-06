// İP-1: para sözleşmesi ve diller arası tutarlılık. Referans örnekler: contracts/money-reference-cases.json (koddan önce yazıldı).
// Zincir: kaynak JSON (kayıpsız) → TS kanonik + sözleşme doğrulaması → PostgreSQL NUMERIC → Python (psycopg Decimal) → TS.
// Ayrıca 10.000 rastgele yuvarlama durumu TS, Python ve (HALF_UP için) PostgreSQL'de karşılaştırılır.
// Ayrı ve yalnız yerel bir test veritabanı kullanır (arch_spike_money_test). Çalıştırma:
//   node --env-file=../../.env --test test/money.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
// uv kabuk OLMADAN çağrılır: Windows kabuğu argümandaki ">" gibi karakterleri yönlendirme sanar.
import { fileURLToPath } from "node:url";
import pg from "pg";
import { parse as losslessParse, LosslessNumber } from "lossless-json";
import { canonicalAmount, money, assertMoney, add, sub, roundMoney, D, MoneyError, type RoundingMode,
  fromMinorUnits, toMinorUnits, roundToScale, roundByPolicy, minorDigits } from "../src/money.ts";

const R = JSON.parse(readFileSync(new URL("../../../contracts/money-reference-cases.json", import.meta.url), "utf8"));
const MINOR: Record<string, number> = JSON.parse(readFileSync(new URL("../../../contracts/currency-minor-units.json", import.meta.url), "utf8")).basamak;
const TEST_DB = "arch_spike_money_test";
const COMPUTE_DIR = fileURLToPath(new URL("../../../workers/compute/", import.meta.url));
let db: pg.Client, testUrl = "";

before(async () => {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL yok: --env-file=../../.env ile çalıştırın");
  const main = new URL(process.env.DATABASE_URL);
  if (!["localhost", "127.0.0.1", "[::1]", "::1"].includes(main.hostname)) throw new Error("Test veritabanı yalnız yerel sunucuda kurulur");
  const admin = new pg.Client({ connectionString: main.toString() });
  await admin.connect();
  await admin.query(`drop database if exists ${TEST_DB}`);
  await admin.query(`create database ${TEST_DB}`);
  await admin.end();
  main.pathname = `/${TEST_DB}`;
  testUrl = main.toString();
  db = new pg.Client({ connectionString: testUrl });
  await db.connect();
  // NUMERIC 'NaN' ve 'Infinity' kabul eder; sözleşme sınırları veritabanında da CHECK ile zorlanır.
  await db.query(`create table money_roundtrip (
    id int primary key, amount numeric not null,
    constraint money_finite check (amount not in ('NaN'::numeric, 'Infinity'::numeric, '-Infinity'::numeric)),
    constraint money_range check (abs(amount) < 1e28 and scale(amount) <= 18))`);
});
after(async () => { await db?.end(); });

function python(input: unknown): any {
  const dir = mkdtempSync(join(tmpdir(), "money-"));
  const inp = join(dir, "in.json"), out = join(dir, "out.json");
  writeFileSync(inp, JSON.stringify(input));
  const r = spawnSync("uv", ["run", "--quiet", "python", "-m", "spike_compute.money_check", inp, out], {
    cwd: COMPUTE_DIR, encoding: "utf8", env: { ...process.env, DATABASE_URL: testUrl },
  });
  assert.equal(r.status, 0, `python hata: ${r.stderr}`);
  return JSON.parse(readFileSync(out, "utf8"));
}

test("kaynak sayı metni kayıpsız okunur ve kanonik tutara çevrilir (TS)", () => {
  for (const c of R.kanonik) {
    const viaJson = (losslessParse(`{"a":${c.kaynak}}`) as { a: LosslessNumber }).a; // sağlayıcı JSON'undan gelir gibi
    assert.equal(canonicalAmount(viaJson), c.beklenen, c.kaynak);
    assert.equal(canonicalAmount(c.kaynak), c.beklenen, c.kaynak);
  }
});

// Reddedilen girdi için hata KODU (kanonik sonuç verirse "OK:<sonuç>"): TS ve Python aynı kodu vermeli.
const code = (fn: () => unknown): string => {
  try { return "OK:" + JSON.stringify(fn()); } catch (e) { if (e instanceof MoneyError) return e.code; throw e; }
};

test("geçersiz tutar, para birimi, mod ve işlenen beklenen hata koduyla reddedilir (TS)", () => {
  for (const c of R.gecersiz_tutar) assert.equal(code(() => canonicalAmount(c.kaynak)), c.kod, JSON.stringify(c.kaynak));
  for (const c of R.para_birimi.gecersiz) assert.equal(code(() => money("1", c)), "invalid_currency", c);
  for (const c of R.para_birimi.gecerli) assert.deepEqual(money("1.50", c), { amount: "1.5", currency: c });
  for (const v of R.gecersiz_islenen.degerler) {
    assert.equal(code(() => add(v, "1")), "invalid_amount", `add ${JSON.stringify(v)}`);
    assert.equal(code(() => roundMoney(v, "TRY", "HALF_UP")), "invalid_amount", `round ${JSON.stringify(v)}`);
  }
  for (const md of R.gecersiz_mod) assert.equal(code(() => roundMoney("1", "TRY", md)), "invalid_mode", JSON.stringify(md));
  for (const c of R.gecersiz_ham_para) assert.equal(code(() => assertMoney(c.deger)), c.kod, JSON.stringify(c.deger));
  for (const c of R.yuvarlama_hata) assert.equal(code(() => roundMoney(c.tutar, c.para, c.mod)), c.kod, JSON.stringify(c));
});

// D-032: beklenen sonuç ya "OK:<json>" ya da hata kodu.
const want = (c: any) => ("beklenen" in c ? "OK:" + JSON.stringify(c.beklenen) : c.kod);
const D032 = {
  kucuk_birim: [...R.kucuk_birim, ...R.kucuk_birim_hata], kucuk_birim_ters: R.kucuk_birim_ters, olcek: R.olcek, politika: R.politika,
};
const d032ts = (inp: typeof D032) => ({
  kucuk_birim: inp.kucuk_birim.map((c: any) => code(() => fromMinorUnits(c.tam, c.para, c.saglayici))),
  kucuk_birim_ters: inp.kucuk_birim_ters.map((c: any) => code(() => toMinorUnits(c.tutar, c.para, c.saglayici))),
  olcek: inp.olcek.map((c: any) => code(() => roundToScale(c.tutar, c.basamak, c.mod))),
  politika: inp.politika.map((c: any) => code(() => roundByPolicy(c.tutar, c.para, c.politika))),
});

test("D-032: küçük birim çevirisi, açık ölçek ve bağlama göre yuvarlama referans örnekleri (TS)", () => {
  const got = d032ts(D032);
  for (const k of Object.keys(D032) as Array<keyof typeof D032>) {
    assert.deepEqual(got[k], D032[k].map(want), k);
  }
});

test("D-032 a: para birimi ve basamak yalnız ISO anlık görüntüsünden; tarihsel kodda yuvarlama reddedilir", () => {
  const iso = JSON.parse(readFileSync(new URL("../../../contracts/iso4217.json", import.meta.url), "utf8"));
  const enumCodes = new Set<string>(JSON.parse(readFileSync(new URL("../../../contracts/currency.schema.json", import.meta.url), "utf8")).enum);
  const current = Object.entries(iso.guncel).filter(([, d]) => Number.isInteger(d));
  assert.deepEqual(MINOR, Object.fromEntries(current));
  assert.deepEqual([...enumCodes].sort(), [...new Set([...current.map(([c]) => c), ...Object.keys(iso.tarihsel)])].sort());
  for (const [c, d] of Object.entries(iso.guncel)) if (d === null) assert.equal(code(() => money("1", c)), "invalid_currency", c);
  for (const c of Object.keys(iso.tarihsel)) {
    assert.deepEqual(money("1", c), { amount: "1", currency: c });
    assert.equal(code(() => roundMoney("1", c, "HALF_UP")), "unverified_currency_scale", c);
  }
});

test("çok büyük üslü girdi işçiyi kilitlemez", () => {
  const t0 = Date.now();
  assert.equal(code(() => canonicalAmount("1e99999999")), "invalid_amount");
  assert.ok(Date.now() - t0 < 50, "reddetme hızlı olmalı");
});

test("aritmetik büyük tutarda sessizce yuvarlanmaz, taşma reddedilir (TS)", () => {
  for (const c of R.aritmetik) {
    let g: string;
    try { g = c.islem === "topla" ? add(c.a, c.b) : sub(c.a, c.b); } catch (e) { assert.ok(e instanceof MoneyError); g = "TASMA"; }
    assert.equal(g, c.beklenen, JSON.stringify(c));
  }
  assert.equal(D.precision, 64);
});

test("yuvarlama referans örnekleri (TS)", () => {
  for (const c of R.yuvarlama) assert.equal(roundMoney(c.tutar, c.para, c.mod), c.beklenen, JSON.stringify(c));
});

test("zincir: TS → PostgreSQL NUMERIC → Python → TS metin ve sayı olarak aynı; PostgreSQL de geçersizi reddeder", async () => {
  const canon = R.kanonik.map((c: any) => canonicalAmount(c.kaynak));
  for (const [i, a] of canon.entries()) await db.query(`insert into money_roundtrip values ($1, $2)`, [i, a]);
  const back = (await db.query(`select id, trim_scale(amount)::text as a from money_roundtrip order by id`)).rows;
  assert.deepEqual(back.map((r) => r.a), canon, "PostgreSQL'den dönen metin kanonik değil");
  for (const bad of ["NaN", "Infinity", "-Infinity", "10000000000000000000000000000", "0.0000000000000000001"]) {
    await assert.rejects(db.query(`insert into money_roundtrip values (999, $1)`, [bad]), undefined, `PostgreSQL kabul etmemeliydi: ${bad}`);
  }
  assert.equal((await db.query(`select (0.1::numeric + 0.2)::text v`)).rows[0].v, "0.3");

  const py = python({
    kanonik: R.kanonik.map((c: any) => c.kaynak), gecersiz_tutar: R.gecersiz_tutar.map((c: any) => c.kaynak),
    gecersiz_para: R.para_birimi.gecersiz, gecersiz_islenen: R.gecersiz_islenen.degerler, gecersiz_mod: R.gecersiz_mod,
    gecersiz_ham_para: R.gecersiz_ham_para.map((c: any) => c.deger), yuvarlama_hata: R.yuvarlama_hata,
    aritmetik: R.aritmetik, yuvarlama: R.yuvarlama, pg: true, ...D032,
  });
  for (const k of Object.keys(D032) as Array<keyof typeof D032>) assert.deepEqual(py[k], D032[k].map(want), `Python ${k}`);
  assert.deepEqual(py.kanonik, canon, "Python kanonik tutarları TS'den farklı");
  // Hata KODLARI da iki dilde aynı olmalı (yalnız "reddedildi" yetmez).
  assert.deepEqual(py.gecersiz_tutar, R.gecersiz_tutar.map((c: any) => code(() => canonicalAmount(c.kaynak))));
  assert.deepEqual(py.gecersiz_tutar, R.gecersiz_tutar.map((c: any) => c.kod));
  assert.deepEqual(py.gecersiz_para, R.para_birimi.gecersiz.map(() => "invalid_currency"));
  assert.deepEqual(py.gecersiz_islenen, [...R.gecersiz_islenen.degerler.map((v: string) => code(() => add(v, "1"))),
    ...R.gecersiz_islenen.degerler.map((v: string) => code(() => roundMoney(v, "TRY", "HALF_UP")))]);
  assert.deepEqual(py.gecersiz_mod, R.gecersiz_mod.map(() => "invalid_mode"));
  assert.deepEqual(py.gecersiz_ham_para, R.gecersiz_ham_para.map((c: any) => c.kod));
  assert.deepEqual(py.yuvarlama_hata, R.yuvarlama_hata.map((c: any) => c.kod));
  assert.deepEqual(py.aritmetik, R.aritmetik.map((c: any) => c.beklenen));
  assert.deepEqual(py.yuvarlama, R.yuvarlama.map((c: any) => c.beklenen));
  assert.deepEqual(py.pg.map((x: [number, string]) => x[1]), canon, "PostgreSQL → Python (Decimal) kanonik değil");
  // Python'dan TS'ye geri dönüş: metin aynı ve sayısal olarak eşit.
  for (const [i, s] of py.pg.map((x: [number, string]) => x[1]).entries()) {
    assert.equal(canonicalAmount(s), canon[i]);
    assert.ok(new D(s).eq(new D(canon[i])));
  }
});

// Tohumlu sözde rastgele üreteç (mulberry32): her çalıştırmada aynı 10.000 durum.
function rng(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

test("10.000 rastgele yuvarlama durumu: TS ve Python birebir aynı; HALF_UP PostgreSQL round() ile de aynı", async () => {
  const r = rng(20261205);
  const currencies = ["TRY", "JPY", "KWD", "USD"];
  const modes: RoundingMode[] = ["HALF_UP", "HALF_EVEN"];
  const cases: Array<{ tutar: string; para: string; mod: RoundingMode }> = [];
  for (let i = 0; i < 10_000; i++) {
    const para = currencies[Math.floor(r() * currencies.length)];
    const digits = MINOR[para];
    // %10'u sınıra yakın: 20–27 basamaklı tam kısım (sayı değil, rakam dizisi olarak üretilir; float'a hiç dönmez).
    const intPart = r() < 0.1
      ? String(1 + Math.floor(r() * 9)) + Array.from({ length: 19 + Math.floor(r() * 8) }, () => Math.floor(r() * 10)).join("")
      : String(Math.floor(r() * 10 ** (1 + Math.floor(r() * 12))));
    // Yarısı tam eşitlik (…5) durumu: yuvarlama modlarının ayrıştığı yer.
    const tie = r() < 0.5;
    const extra = 1 + Math.floor(r() * 4);
    let frac = Array.from({ length: digits + extra }, () => Math.floor(r() * 10)).join("");
    if (tie) frac = frac.slice(0, digits) + "5";
    const sign = r() < 0.3 ? "-" : "";
    const tutar = canonicalAmount(`${sign}${intPart}.${frac}`);
    cases.push({ tutar, para, mod: modes[i % 2] });
  }
  const ts = cases.map((c) => roundMoney(c.tutar, c.para, c.mod));
  const py = python({ kanonik: [], gecersiz_tutar: [], gecersiz_para: [], aritmetik: [], yuvarlama: cases, pg: false }).yuvarlama;
  const diff = cases.map((c, i) => [c, ts[i], py[i]] as const).filter(([, a, b]) => a !== b);
  assert.equal(diff.length, 0, `TS ve Python ${diff.length} durumda farklı; ilk: ${JSON.stringify(diff[0])}`);
  assert.ok(cases.filter((c) => /5$/.test(c.tutar)).length > 4000, "yeterli eşitlik durumu üretilmedi");
  assert.ok(cases.filter((c) => c.tutar.replace("-", "").split(".")[0].length >= 20).length > 800, "sınıra yakın durum üretilmedi");

  // PostgreSQL round(numeric, n) eşitlikte sıfırdan uzağa yuvarlar = HALF_UP. HALF_EVEN PostgreSQL'de yerleşik değildir;
  // bu yüzden yuvarlama uygulama katmanında yapılır, veritabanı tam değeri saklar.
  const up = cases.map((c, i) => ({ ...c, i })).filter((c) => c.mod === "HALF_UP");
  const pgRes = (await db.query(
    `select i, trim_scale(round(t::numeric, d))::text as v
     from unnest($1::int[], $2::text[], $3::int[]) as x(i, t, d) order by i`,
    [up.map((c) => c.i), up.map((c) => c.tutar), up.map((c) => MINOR[c.para])])).rows;
  const pgDiff = pgRes.filter((row) => (row.v === "-0" ? "0" : row.v) !== ts[row.i]);
  assert.equal(pgDiff.length, 0, `PostgreSQL HALF_UP ${pgDiff.length} durumda farklı; ilk: ${JSON.stringify(pgDiff[0])}`);
});

test("üretilmiş TS ve Python tipleri sözleşmeyle güncel (sözleşme değişip tip üretilmezse başarısız)", () => {
  const contracts = fileURLToPath(new URL("../../../contracts/", import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), "gen-"));
  const banner = "// ÜRETİLDİ: contracts/money.schema.json → json-schema-to-typescript. Elle düzenlenmez.";
  const ts = spawnSync(process.execPath, [fileURLToPath(new URL("../node_modules/json-schema-to-typescript/dist/src/cli.js", import.meta.url)),
    "-i", "money.schema.json", "-o", join(dir, "money.ts"), "--cwd", ".", "--bannerComment", banner], { cwd: contracts, encoding: "utf8" });
  assert.equal(ts.status, 0, ts.stderr);
  assert.equal(readFileSync(join(dir, "money.ts"), "utf8"), readFileSync(new URL("../src/generated/money.ts", import.meta.url), "utf8"),
    "TS tipleri güncel değil: contracts'tan yeniden üretin");
  const py = spawnSync("uv", ["run", "--quiet", "datamodel-codegen", "--input", "../../contracts/money.schema.json", "--input-file-type", "jsonschema",
    "--output", join(dir, "py"), "--output-model-type", "dataclasses.dataclass",
    "--custom-file-header", "# ÜRETİLDİ: contracts/*.schema.json -> datamodel-code-generator. Elle düzenlenmez."],
    { cwd: COMPUTE_DIR, encoding: "utf8" });
  assert.equal(py.status, 0, py.stderr);
  for (const f of ["__init__.py", "currency.py"]) {
    assert.equal(readFileSync(join(dir, "py", f), "utf8"), readFileSync(join(COMPUTE_DIR, "spike_compute", "generated", f), "utf8"),
      `Python tipleri güncel değil (${f}): contracts'tan yeniden üretin`);
  }
});

test("D-032 b: 3.000 rastgele küçük birim gidiş-dönüşü (sağlayıcı yok/null/adyen) TS ve Python'da aynı; to(from(x)) = x; fazla basamak reddedilir", () => {
  const r = rng(32);
  const codes = Object.keys(MINOR).sort();
  const kucuk_birim: any[] = [], kucuk_birim_ters: any[] = [];
  for (let i = 0; i < 3000; i++) {
    const para = codes[Math.floor(r() * codes.length)];
    const p = r(); const saglayici = p < 0.4 ? "adyen" : p < 0.7 ? null : undefined;
    const len = 1 + Math.floor(r() * 28); // 28 basamağa kadar: tam kısmı sınırın hemen altı
    let tam = String(1 + Math.floor(r() * 9)) + Array.from({ length: len - 1 }, () => Math.floor(r() * 10)).join("");
    if (r() < 0.05) tam = "0"; else if (r() < 0.3) tam = "-" + tam;
    kucuk_birim.push({ tam, para, saglayici });
    // Ters yön: aynı tutar ve basamak sınırını bir basamak aşan tutar (sessiz yuvarlama yerine scale_exceeded beklenir).
    const amt = fromMinorUnits(tam, para, saglayici);
    assert.equal(toMinorUnits(amt, para, saglayici), tam);
    const digits = minorDigits(para, saglayici);
    const base = new D(amt).toFixed(digits);
    kucuk_birim_ters.push({ tutar: amt, para, saglayici });
    kucuk_birim_ters.push({ tutar: digits === 0 ? `${base}.7` : `${base}7`, para, saglayici });
  }
  const inp = { kucuk_birim, kucuk_birim_ters, olcek: [], politika: [] };
  const ts = d032ts(inp);
  const py = python({ kanonik: [], gecersiz_tutar: [], gecersiz_para: [], aritmetik: [], yuvarlama: [], pg: false, ...inp });
  assert.deepEqual(py.kucuk_birim, ts.kucuk_birim, "Python küçük birim çevirisi TS'den farklı");
  assert.deepEqual(py.kucuk_birim_ters, ts.kucuk_birim_ters, "Python ters çeviri TS'den farklı");
  const odd = ts.kucuk_birim_ters.filter((_, i) => i % 2 === 1);
  assert.ok(odd.every((x) => x === "scale_exceeded"), "fazla basamak sessizce kabul edildi");
  assert.deepEqual(ts.kucuk_birim_ters.filter((_, i) => i % 2 === 0), kucuk_birim.map((c) => "OK:" + JSON.stringify(c.tam)));
});
