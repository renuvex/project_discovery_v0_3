"""Diller arası para kontrolü: TypeScript testinin yazdığı girdi dosyasını okur, Python sonucunu yazar.
Reddedilen girdiler için yalnız "reddedildi" değil HATA KODU döner; böylece iki dilin aynı kodu verdiği de karşılaştırılır.
Ayrıca PostgreSQL'deki money_roundtrip tablosundaki tutarları psycopg ile (Decimal olarak) okuyup kanonik metne çevirir.
Kullanım: uv run python -m spike_compute.money_check <girdi.json> <cikti.json>   (DATABASE_URL ortamdan)
"""
from __future__ import annotations

import json
import os
import sys

from . import money as m


def _code(fn) -> str:
    try:
        return "OK:" + json.dumps(fn(), ensure_ascii=False)
    except m.MoneyError as e:
        return e.code


def run(inp: dict) -> dict:
    out: dict = {
        "kanonik": [m.canonical_amount(c) for c in inp["kanonik"]],
        "gecersiz_tutar": [_code(lambda c=c: m.canonical_amount(c)) for c in inp["gecersiz_tutar"]],
        "gecersiz_para": [_code(lambda c=c: m.money("1", c)) for c in inp["gecersiz_para"]],
        "gecersiz_islenen": [_code(lambda c=c: m.add(c, "1")) for c in inp.get("gecersiz_islenen", [])]
        + [_code(lambda c=c: m.round_money(c, "TRY", "HALF_UP")) for c in inp.get("gecersiz_islenen", [])],
        "gecersiz_mod": [_code(lambda c=c: m.round_money("1", "TRY", c)) for c in inp.get("gecersiz_mod", [])],
        "gecersiz_ham_para": [_code(lambda c=c: m.assert_money(c)) for c in inp.get("gecersiz_ham_para", [])],
        "yuvarlama_hata": [_code(lambda c=c: m.round_money(c["tutar"], c["para"], c["mod"])) for c in inp.get("yuvarlama_hata", [])],
        "aritmetik": [],
        "yuvarlama": [m.round_money(c["tutar"], c["para"], c["mod"]) for c in inp["yuvarlama"]],
        "pg": [],
        # D-032: küçük birim çevirisi, açık ölçek ve bağlama göre yuvarlama. Sonuç "OK:<json>" ya da hata kodu.
        "kucuk_birim": [_code(lambda c=c: m.from_minor_units(c["tam"], c["para"], c.get("saglayici"))) for c in inp.get("kucuk_birim", [])],
        "kucuk_birim_ters": [_code(lambda c=c: m.to_minor_units(c["tutar"], c["para"], c.get("saglayici"))) for c in inp.get("kucuk_birim_ters", [])],
        "olcek": [_code(lambda c=c: m.round_to_scale(c["tutar"], c["basamak"], c["mod"])) for c in inp.get("olcek", [])],
        "politika": [_code(lambda c=c: m.round_by_policy(c["tutar"], c["para"], c["politika"])) for c in inp.get("politika", [])],
    }
    for c in inp["aritmetik"]:
        try:
            out["aritmetik"].append(m.add(c["a"], c["b"]) if c["islem"] == "topla" else m.sub(c["a"], c["b"]))
        except m.MoneyError:
            out["aritmetik"].append("TASMA")
    if inp.get("pg"):
        import psycopg

        # Windows'ta "localhost" önce IPv6 (::1) denenir; veritabanı yalnız 127.0.0.1'de dinlediği için bağlantı
        # zaman aşımını bekliyordu (ölçüldü: ~130 sn). Adres açıkça IPv4'e çevrilir.
        dsn = os.environ["DATABASE_URL"].replace("@localhost:", "@127.0.0.1:").replace("//localhost:", "//127.0.0.1:")
        with psycopg.connect(dsn, connect_timeout=10) as conn:
            rows = conn.execute("select id, amount from money_roundtrip order by id").fetchall()
        # psycopg NUMERIC'i Decimal olarak verir (float değil); kanonik metne çevrilir.
        out["pg"] = [[i, m._canonical(a, "pg")] for i, a in rows]
    return out


if __name__ == "__main__":
    data = json.loads(open(sys.argv[1], encoding="utf-8").read())
    open(sys.argv[2], "w", encoding="utf-8").write(json.dumps(run(data), ensure_ascii=False))
