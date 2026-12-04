// Şema yardımcı aracı: verilen tiplerin alan adlarını ve tiplerini yazdırır (veri okumaz).
import { gql, typeLabel, TYPE_REF } from "./ikas.ts";

const names = process.argv.slice(2);
for (const n of names) {
  const r = await gql(
    `query($n:String!){ __type(name:$n){ name kind fields { name type { ${TYPE_REF} } } inputFields { name type { ${TYPE_REF} } } enumValues { name } } }`,
    { n },
  );
  const t = r.data?.__type;
  if (!t) { console.log(`${n}: bulunamadı`); continue; }
  const list = t.fields ?? t.inputFields ?? [];
  const extra = t.enumValues ? ` = ${t.enumValues.map((e: any) => e.name).join(" | ")}` : "";
  console.log(`${t.name} (${t.kind})${extra}`);
  for (const f of list) console.log(`  ${f.name}: ${typeLabel(f.type)}`);
}
