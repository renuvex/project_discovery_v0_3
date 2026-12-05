// Adım 1: bağlantı ve şema kontrolü. Müşteri verisi okunmaz; yalnız mağaza kimliği, izinler ve şema adları.
import { gql, typeLabel, baseTypeName, TYPE_REF, sanitizeMessage } from "./ikas.ts";

async function typeFields(name: string) {
  const r = await gql(`query($n:String!){ __type(name:$n){ name kind fields { name type { ${TYPE_REF} } args { name type { ${TYPE_REF} } } } } }`, { n: name });
  if (r.errors) throw new Error(`Şema okunamadı (${name}): ${sanitizeMessage(r.errors.map((e) => e.message).join("; "))}`);
  return r.data?.__type;
}

async function main() {
  console.log("1) Token alınıyor…");
  const query = await typeFields("Query");
  if (!query) throw new Error("Query tipi okunamadı (şema inceleme kapalı olabilir)");
  console.log("   Token alındı; şema incelemesi açık.\n");

  const wanted = ["me", "getMerchant", "getAuthorizedApp", "listOrder", "listOrderTransactions", "listProduct", "listSalesChannel"];
  console.log("2) Kullanılacak sorgular ve parametreleri:");
  const byName = new Map<string, any>((query.fields ?? []).map((f: any) => [f.name, f]));
  for (const w of wanted) {
    const f = byName.get(w);
    if (!f) { console.log(`   - ${w}: YOK`); continue; }
    const args = (f.args ?? []).map((a: any) => `${a.name}: ${typeLabel(a.type)}`).join(", ");
    console.log(`   - ${w}(${args}) → ${typeLabel(f.type)}`);
  }

  // me ve getMerchant: yalnız kimlik/izin alanları seçilir.
  console.log("\n3) Mağaza ve izinler:");
  const meType = await typeFields(baseTypeName(byName.get("me")?.type));
  const meFields = new Set((meType?.fields ?? []).map((f: any) => f.name));
  const mePick = ["id", "scope", "scopes"].filter((f) => meFields.has(f));
  if (mePick.length) {
    const me = await gql(`{ me { ${mePick.join(" ")} } }`);
    if (me.errors) console.log(`   me hatası: ${me.errors.map((e) => e.message).join("; ")}`);
    else console.log(`   me: ${mePick.map((k) => `${k}=${JSON.stringify(String(me.data?.me?.[k] ?? ""))}`).join(" | ")}`);
  }
  const mType = await typeFields(baseTypeName(byName.get("getMerchant")?.type));
  const mFields = new Set((mType?.fields ?? []).map((f: any) => f.name));
  const mPick = ["id", "storeName", "currencyCode", "defaultCurrencyCode"].filter((f) => mFields.has(f));
  if (mPick.length) {
    const m = await gql(`{ getMerchant { ${mPick.join(" ")} } }`);
    if (m.errors) console.log(`   getMerchant hatası: ${m.errors.map((e) => e.message).join("; ")}`);
    else console.log(`   mağaza: ${mPick.map((k) => `${k}=${String(m.data?.getMerchant?.[k] ?? "")}`).join(" | ")}`);
  }

  // Order tipinin alan adları ve tipleri (veri yok, yalnız şema).
  console.log("\n4) Order tipindeki alanlar (yalnız ad ve tip):");
  const listOrderType = await typeFields(baseTypeName(byName.get("listOrder")?.type));
  const dataField = (listOrderType?.fields ?? []).find((f: any) => f.name === "data");
  const orderType = await typeFields(baseTypeName(dataField?.type));
  console.log(`   Sayfa tipi (${listOrderType?.name}): ${(listOrderType?.fields ?? []).map((f: any) => f.name).join(", ")}`);
  console.log(`   ${orderType?.name}:`);
  for (const f of orderType?.fields ?? []) console.log(`     ${f.name}: ${typeLabel(f.type)}`);
}

main().catch((e) => {
  console.error(`HATA: ${e instanceof Error ? (e.message || (e as any).code || e.name) : String(e)}`);
  process.exit(1);
});
