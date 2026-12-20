"""MEB e-Okul'un herkese açık "Taban Puan Bilgileri" sayfasından sınavlı okulları okur.

Saniyede en fazla bir istek gönderir, engel görürse durur; yeniden çalıştırınca kaldığı yerden sürer.
Baştan okumak için: --force
"""
import html
import json
import pathlib
import re
import sys
import time

import requests

URL = "https://e-okul.meb.gov.tr/OrtaOgretim/OKL/OOK06006.aspx"
OUT = pathlib.Path(__file__).resolve().parent.parent / "data/raw/eokul_okullar.jsonl"
DONE = OUT.with_name("eokul_tamam.json")
TURLER = {"21": "fen-sosyal", "22": "anadolu", "6": "imam-hatip", "552": "meslek"}
ARALIK = 1.05
s = requests.Session()
s.headers["User-Agent"] = "lgs-tercih-rehberi-veri-betigi/1.0"
son = 0.0


class Engel(Exception):
    pass


def iste(data=None) -> str:
    global son
    for deneme in range(3):
        time.sleep(max(0, son + ARALIK - time.monotonic()))
        son = time.monotonic()
        try:
            r = s.post(URL, data=data, headers={"Referer": URL}, timeout=30) if data else s.get(URL, timeout=30)
        except requests.RequestException:
            if deneme == 2:
                raise
            time.sleep(10)
            continue
        if r.status_code >= 500 and deneme < 2:
            time.sleep(10)
            continue
        if r.status_code != 200 or re.search(r"captcha|Engellendi|has been blocked", r.text, re.I) or "ddlTercihTuru" not in r.text:
            raise Engel(f"HTTP {r.status_code}, {len(r.text)} karakter")
        return r.text
    raise Engel("sunucu yanıt vermiyor")


def alanlar(t: str, hedef: str, **ek) -> dict:
    d = {}
    for m in re.finditer(r"<input[^>]*type=\"hidden\"[^>]*>", t):
        ad, deger = re.search(r'name="([^"]+)"', m[0]), re.search(r'value="([^"]*)"', m[0])
        if ad:
            d[ad[1]] = html.unescape(deger[1]) if deger else ""
    return {**d, "__EVENTTARGET": hedef, "__EVENTARGUMENT": "", **ek}


def secenek(t: str, ad: str) -> list:
    m = re.search(rf'<select[^>]*name="{ad}".*?</select>', t, re.S)
    return [(v, html.unescape(n).strip()) for v, n in re.findall(r'<option[^>]*value="([^"]*)"[^>]*>([^<]*)', m[0])] if m else []


def satirlar(t: str) -> list:
    t = re.sub(r"<(script|style|select).*?</\1>", "", t, flags=re.S)
    hucre = lambda r: [re.sub(r"\s+", " ", html.unescape(re.sub("<[^>]+>", "", x))).strip()
                       for x in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", r, re.S)]
    rows = [hucre(r) for r in re.findall(r"<tr[^>]*>(.*?)</tr>", t, re.S)]
    i = next((i for i, r in enumerate(rows) if "Okul Türü" in r), None)
    return [] if i is None else [dict(zip(rows[i], r)) for r in rows[i + 1:] if len(r) == len(rows[i])]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if "--force" in sys.argv:
        for p in (OUT, DONE):
            p.unlink(missing_ok=True)
    if DONE.exists():
        print("e-Okul verisi zaten tam; yenilemek için --force")
        return 0
    var = {(x["tur"], x["kod"]) for x in map(json.loads, OUT.read_text("utf-8").splitlines())} if OUT.exists() else set()
    ilk, toplam = iste(), 0
    with OUT.open("a", encoding="utf-8") as f:
        for tur, ad in TURLER.items():
            a = iste(alanlar(ilk, "ddlTercihTuru", ddlTercihTuru=tur))
            iller = [(v, n) for v, n in secenek(a, "ddlIl") if v != "-1" and n != "BAKANLIK"]
            assert len(iller) == 81, f"il sayısı {len(iller)}"
            for il, il_ad in iller:
                b = iste(alanlar(a, "ddlIl", ddlTercihTuru=tur, ddlIl=il, ddlIlce="-1", ddlOkul="-1"))
                okullar = [(v, n) for v, n in secenek(b, "ddlOkul") if n.endswith("SINAVLI")]
                for kod, okul in okullar:
                    toplam += 1
                    if (ad, kod) in var:
                        continue
                    c = iste(alanlar(b, "", ddlTercihTuru=tur, ddlIl=il, ddlIlce="-1", ddlOkul=kod, btnGiris="Listele", hdnKontrol="1"))
                    f.write(json.dumps(dict(tur=ad, il=il_ad, kod=kod, okul=okul, satir=satirlar(c)), ensure_ascii=False) + "\n")
                    f.flush()
                print(f"{ad} {il_ad}: {len(okullar)} okul (toplam {toplam})", flush=True)
    DONE.write_text(json.dumps(dict(tarih=time.strftime("%Y-%m-%d"), okul=toplam)), "utf-8")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Engel as e:
        print("DURDU: e-Okul erişimi kesti:", e)
        sys.exit(1)
