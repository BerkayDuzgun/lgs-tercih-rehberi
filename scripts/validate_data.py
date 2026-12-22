"""public/data/okullar.json ve yuzdelik-2026.json dosyalarını doğrular; hata varsa 1 ile çıkar.

--eksik-kabul: e-Okul okuması bitmeden (tamam=false) yapılan ara denetimlerde kayıt eşiğini atlar.
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.stdout.reconfigure(encoding="utf-8")
hata = []
TURLER = {"fen", "anadolu", "sosyal", "imam-hatip", "mesleki", "diger"}


def kontrol(ok, m):
    print("GEÇTİ" if ok else "KALDI", m)
    if not ok:
        hata.append(m)


def oku(ad):
    return json.loads((ROOT / "public/data" / ad).read_text("utf-8", errors="strict"),
                      parse_constant=lambda c: hata.append(f"{ad}: geçersiz sayı {c}"))


d = oku("okullar.json")
p = d["programlar"]
kontrol(isinstance(d.get("tamam"), bool) and d.get("kaynak") and re.fullmatch(r"\d{4}-\d\d-\d\d", d.get("okundu", "")), "üst bilgiler")
if d["tamam"] or "--eksik-kabul" not in sys.argv:
    kontrol(d["tamam"], "e-Okul okuması tamamlanmış (data/raw/eokul_tamam.json)")
    okul = len({x["kod"] for x in p})
    # MEB 2026 yerleştirme raporu Tablo 8: %10'luk dilim tek başına 1.193 farklı okula yerleşti; sınavlı okul sayısı bunun altında olamaz
    kontrol(okul >= 1193, f"okul sayısı {okul} ≥ 1.193 (MEB 2026 raporu, Tablo 8)")
    liste = json.loads((ROOT / "data/raw/eokul_tamam.json").read_text("utf-8"))["okul"]
    kontrol(okul >= 0.98 * liste, f"e-Okul listesindeki {liste} okulun {okul} tanesi işlendi (aynı okul birden çok listede olabilir)")
kontrol(len({x["id"] for x in p}) == len(p), "program kimlikleri tekil")
kontrol(all(re.fullmatch(r"\d{5,7}", x["kod"]) and x["id"].startswith(x["kod"] + "-") for x in p), "kurum kodları")
kontrol(all(x["ad"] and x["il"] and x["ilce"] and x["turAdi"] for x in p), "zorunlu alanlar dolu")
kontrol({x["tur"] for x in p} <= TURLER and not any(x["tur"] == "diger" for x in p), f"okul türleri {sorted({x['tur'] for x in p})}")
kontrol(len({x["il"] for x in p}) == 81 or not d["tamam"], f"il sayısı {len({x['il'] for x in p})}")
kontrol(not any(x["alan"] and "SINAVSIZ" in x["alan"].upper() for x in p), "sınavsız programlar merkezî listede yok")
kotu = [x["id"] for x in p if x["taban"] is not None and not 100 <= x["taban"] <= 500]
kontrol(not kotu, f"taban puanlar 100–500 aralığında {kotu[:5]}")
kotu = [x["id"] for x in p if x["bosKontenjan"] is not None and not 0 <= x["bosKontenjan"] <= 1000]
kontrol(not kotu, f"boş kontenjan 0–1000 aralığında {kotu[:5]}")
fen = sorted(x["taban"] for x in p if x["tur"] == "fen" and x["taban"])
ana = sorted(x["taban"] for x in p if x["tur"] == "anadolu" and x["taban"])
if fen and ana:
    kontrol(fen[len(fen) // 2] > ana[len(ana) // 2], f"makullük: fen lisesi medyanı ({fen[len(fen) // 2]:.1f}) > Anadolu medyanı ({ana[len(ana) // 2]:.1f})")
kotu = [x["id"] for x in p if "bulunmayan" in x["turAdi"].lower() and x["hazirlik"]]
kontrol(not kotu, f"'Hazırlık Sınıfı Bulunmayan' programlar hazırlıklı işaretlenmemiş {kotu[:5]}")
# Ham e-Okul satırıyla çapraz denetim: e-Okul hazırlık sütunlarını okulun bütün satırlarına koyar (Y9 örnekleminde bulundu).
ham_yol = ROOT / "data/raw/eokul_okullar.jsonl"
if ham_yol.exists():
    ham = {}
    for satir in ham_yol.read_text("utf-8").splitlines():
        o = json.loads(satir)
        for s in o["satir"]:
            k = (o["kod"], s["Okul Türü"].strip(), (s.get("Yabancı Dil") or "").strip() or None, (s.get("Alan") or "").strip() or None)
            ham.setdefault(k, s)
    eksik, kayip = [], []
    for x in p:
        s = ham.get((x["kod"], x["turAdi"], x["dil"], x["alan"]))
        if s is None:
            eksik.append(x["id"])
            continue
        p9, hp = (s.get("9.Sınıf Puan(Emsal Puan-1)") or "").strip(), (s.get("Hazırlık Puan") or "").strip()
        if p9 and not hp and "bulunan" not in x["turAdi"].lower() and x["taban"] is None:
            kayip.append(x["id"])
    kontrol(not eksik, f"her program ham e-Okul satırıyla eşleşiyor {eksik[:5]}")
    kontrol(not kayip, f"hamda 9. sınıf tabanı olan hazırlıksız programların tabanı kaybolmamış {kayip[:5]}")
kotu = [x["id"] for x in p for a in ("ad", "il", "ilce", "turAdi", "alan", "dil") if x[a] and (x[a] != x[a].strip() or "  " in x[a])]
kontrol(not kotu, f"metin alanlarında çift/baş/son boşluk yok {kotu[:5]}")
metin = json.dumps(p, ensure_ascii=False)
kontrol(not re.search("\ufffd|Ã.|Ä.|Å.", metin) and all(c in metin for c in "ğüşıİöç"), "Türkçe karakterler sağlam")

y = oku("yuzdelik-2026.json")
noktalar = y["noktalar"] if isinstance(y, dict) and "noktalar" in y else y
ciftler = [(a["puan"], a["yuzdelik"]) if isinstance(a, dict) else tuple(a) for a in noktalar]
ciftler.sort()
kontrol(len(ciftler) >= 20 and all(b[1] < a[1] for a, b in zip(ciftler, ciftler[1:])), f"yüzdelik eğrisi {len(ciftler)} nokta, puan arttıkça yüzdelik azalıyor")
kontrol(isinstance(y, dict) and len(y.get("hata", [])) == len(ciftler) - 1 and all(0 < h <= 5 for _, _, h in y["hata"]),
        "yüzdelik eğrisi: her aralık için ölçülmüş hata payı var (scripts/yuzdelik_hata.py)")
r = oku("yerlesim.json")  # MEB 2026 ilk yerleştirme raporu (scripts/rapor_build.py)
ts = r["tercihSirasi"]["2026"]
kontrol(len(ts) == 10 and sum(x["ogrenci"] for x in ts) == r["merkezi"]["2026"]["yerlesen"] == 190_473
        and r["dilim5"]["2026"]["Toplam"]["toplam"] == 43_850 and r["genel"]["2026"]["doluluk"] == 76.48,
        "yerlesim.json: MEB raporu tabloları kendi toplamlarıyla tutarlı")
for f in (ROOT / "public/data").glob("*.json"):
    kontrol(0 < f.stat().st_size < 10_000_000, f"{f.name} {f.stat().st_size / 1e6:.2f} MB")
print("SONUÇ:", "BAŞARILI" if not hata else f"{len(hata)} HATA")
sys.exit(bool(hata))
