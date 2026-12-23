"""MEB ÖDSGM "2026 LGS Kapsamında İlk Yerleştirme Sonuç Raporu" tablolarını public/data/yerlesim.json'a çevirir.

Kaynak: data/raw/lgs2026_meb_yerlestirme_raporu.pdf
  https://odsgm.meb.gov.tr/meb_iys_dosyalar/2026_08/6a72dd74c263a920303943_lgs_2026_yerlestirme_raporu_kamuoyu_0508.pdf
Tablo 1-3 (kontenjan, tercih yapan, yerleşen, doluluk), Tablo 4 (%5'lik dilim, tercih sırası × okul türü),
Tablo 5 (merkezî puanla yerleşenlerin tercih sırası dağılımı). Hiçbir değer elle yazılmaz.

Yeni yıl: py -3 scripts/rapor_build.py --yil 2027 --url <MEB PDF adresi> [--ay "Ağustos 2027"]
  PDF data/raw/lgs<yil>_meb_yerlestirme_raporu.pdf adıyla konur. Raporun sayfa düzeni değişirse
  (SAYFALAR, tablo başlıkları) betik assert ile durur; uydurma değer üretmez.
"""
import argparse
import json
import pathlib
import re
import sys

import pymupdf

ROOT = pathlib.Path(__file__).resolve().parent.parent
SAYFALAR = (11, 12, 15, 16)  # Tablo 1-2, Tablo 3, Tablo 4, Tablo 5 (0 tabanlı; 2026 raporu)
VARSAYILAN_URL = {2026: "https://odsgm.meb.gov.tr/meb_iys_dosyalar/2026_08/6a72dd74c263a920303943_lgs_2026_yerlestirme_raporu_kamuoyu_0508.pdf"}
VARSAYILAN_AY = {2026: "Ağustos 2026"}
TURLER = ["Anadolu İmam Hatip Lisesi", "Anadolu Lisesi", "Fen Lisesi", "Mesleki ve Teknik Anadolu Lisesi", "Sosyal Bilimler Lisesi"]
NUM = re.compile(r"^[\d.]+(,\d+)?$")
sayi = lambda s: float(s.replace(".", "").replace(",", ".")) if "," in s else int(s.replace(".", ""))


def hucre(page):
    return [c.strip() for c in page.get_text().split("\n") if c.strip()]


def sonraki(c, i, n):
    """i'den sonra gelen ilk n sayısal hücre."""
    out = []
    while len(out) < n:
        i += 1
        if NUM.match(c[i]):
            out.append(sayi(c[i]))
    return out, i


def tablo_yil(c, baslik, n):
    i = next(k for k, x in enumerate(c) if x == baslik)
    rows = {}
    for _ in range(2):
        while not re.fullmatch(r"20\d\d", c[i]):
            i += 1
        yil = int(c[i])
        rows[yil], i = sonraki(c, i, n)
        i += 1
    return rows


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    a = argparse.ArgumentParser()
    a.add_argument("--yil", type=int, default=2026)
    a.add_argument("--pdf")
    a.add_argument("--url")
    a.add_argument("--ay", help='raporun yayım ayı, ör. "Ağustos 2027"')
    a.add_argument("--out", default=str(ROOT / "public/data/yerlesim.json"))
    a = a.parse_args()
    Y, O = a.yil, a.yil - 1
    url = a.url or VARSAYILAN_URL.get(Y)
    ay = a.ay or VARSAYILAN_AY.get(Y)
    if not url or not ay:
        sys.exit(f"{Y} için --url ve --ay gerekli (resmî MEB rapor adresi ve yayım ayı)")
    d = pymupdf.open(a.pdf or ROOT / f"data/raw/lgs{Y}_meb_yerlestirme_raporu.pdf")
    p12, p13, p16, p17 = (hucre(d[k]) for k in SAYFALAR)
    t1 = tablo_yil(p12, "TABLO 1", 3)
    t2 = tablo_yil(p12, "TABLO 2", 4)
    t3 = tablo_yil(p13, "TABLO 3", 4)
    genel = {y: dict(kontenjan=v[0], yerlesen=v[1], doluluk=v[2]) for y, v in t1.items()}
    merkezi = {y: dict(kontenjan=v[0], tercihYapan=v[1], yerlesen=v[2], doluluk=v[3]) for y, v in t2.items()}
    yerel = {y: dict(kontenjan=v[0], tercihYapan=v[1], yerlesen=v[2], doluluk=v[3]) for y, v in t3.items()}

    # Tablo 4: her yıl için 5 tercih satırı + Toplam; satır = 5 tür × (sayı, yüzde) + toplam (sayı, yüzde)
    i = p16.index("TABLO 4")
    dilim5 = {}
    for _ in range(2):
        while not re.fullmatch(r"20\d\d", p16[i]):
            i += 1
        yil = int(p16[i])
        satirlar = {}
        for etiket in ["1", "2", "3", "4", "5+", "Toplam"]:
            sirali = etiket in ("1", "2", "3", "4")  # "5 ve üzeri" ve "Toplam" etiketi sayı değil
            v, i = sonraki(p16, i, 13 if sirali else 12)
            if sirali:
                assert v[0] == int(etiket), (yil, etiket, v)
                v = v[1:]
            satirlar[etiket] = dict(turler={t: v[2 * k] for k, t in enumerate(TURLER)}, toplam=v[10], yuzde=v[11])
        dilim5[yil] = satirlar
        i += 1

    # Tablo 5: tercih sırası 1..10, her satır: sıra, Y sayı, yüzde, Y-1 sayı, yüzde
    i = p17.index("TABLO 5")
    sira = {Y: [], O: []}
    while len(sira[Y]) < 10:
        i += 1
        if re.fullmatch(r"\d{1,2}", p17[i]) and int(p17[i]) == len(sira[Y]) + 1:
            v, i = sonraki(p17, i, 4)
            sira[Y].append(dict(sira=len(sira[Y]) + 1, ogrenci=v[0], yuzde=v[1]))
            sira[O].append(dict(sira=len(sira[O]) + 1, ogrenci=v[2], yuzde=v[3]))

    # Tutarlılık: toplamlar kaynaktaki toplamlarla örtüşmeli
    for tablo in (genel, merkezi, yerel, dilim5):
        assert set(tablo) == {Y, O}, (sorted(tablo), Y, O)  # rapor beklenen iki yılı içermeli
    for y in (Y, O):
        s = dilim5[y]
        assert sum(s[k]["toplam"] for k in ["1", "2", "3", "4", "5+"]) == s["Toplam"]["toplam"], y
        for t in TURLER:
            assert sum(s[k]["turler"][t] for k in ["1", "2", "3", "4", "5+"]) == s["Toplam"]["turler"][t], (y, t)
        assert abs(genel[y]["yerlesen"] - merkezi[y]["yerlesen"] - yerel[y]["yerlesen"]) < 1, y
    assert sum(r["ogrenci"] for r in sira[Y]) == merkezi[Y]["yerlesen"]

    out = dict(
        kaynak=f"MEB ÖDSGM, {Y} LGS Kapsamında İlk Yerleştirme Sonuç Raporu ({ay})",
        url=url,
        genel=genel, merkezi=merkezi, yerel=yerel, dilim5=dilim5, tercihSirasi=sira,
    )
    pathlib.Path(a.out).write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), "utf-8")
    print("genel", genel[Y], "\nmerkezi", merkezi[Y], "\n%5 toplam", dilim5[Y]["Toplam"]["toplam"],
          "\n1. tercih", sira[Y][0], "10.", sira[Y][9])


if __name__ == "__main__":
    main()
