"""data/raw/eokul_okullar.jsonl -> public/data/okullar.json

Her satır bir okulun bir programıdır (okul türü + yabancı dil + alan). Yalnızca MEB e-Okul
"Taban Puan Bilgileri" sayfasındaki değerler kullanılır; yüzdelik dilim burada hesaplanmaz,
arayüz src/lib/hesap.ts'teki resmî eğriyle hesaplar.
"""
import datetime as dt
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw" / "eokul_okullar.jsonl"
DONE = ROOT / "data" / "raw" / "eokul_tamam.json"
OUT = ROOT / "public" / "data" / "okullar.json"
# Kuru çalıştırma / yeni yıl denemesi: --raw, --done, --out ile yollar değiştirilebilir (varsayılanlar yukarıda)
for _ad in ("raw", "done", "out"):
    if f"--{_ad}" in sys.argv:
        globals()[_ad.upper()] = pathlib.Path(sys.argv[sys.argv.index(f"--{_ad}") + 1])


def sayi(s: str | None) -> float | None:
    s = (s or "").strip().replace(".", "").replace(",", ".")
    return float(s) if re.fullmatch(r"\d+(\.\d+)?", s) else None


def tur(ad: str) -> str:
    a = ad.replace("İ", "i").replace("I", "ı").lower()
    for anahtar, t in (("fen lisesi", "fen"), ("sosyal bilimler", "sosyal"), ("imam hatip", "imam-hatip"),
                       ("meslek", "mesleki"), ("teknik", "mesleki"), ("anadolu lisesi", "anadolu")):
        if anahtar in a:
            return t
    return "diger"


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    if not RAW.exists():
        print("data/raw/eokul_okullar.jsonl yok; önce scripts/fetch_data.py çalıştırılmalı.")
        return 1
    programlar, gorulen, sira, atlanan = [], set(), {}, 0
    for satir in RAW.read_text("utf-8").splitlines():
        o = json.loads(satir)
        m = re.fullmatch(r"(.+?) / (.+) \((\d+)\) / .+", o["okul"])
        assert m and m[3] == o["kod"], o["okul"]
        ilce, ad = (re.sub(r"\s+", " ", x).strip() for x in (m[1], m[2]))  # e-Okul adlarında çift boşluk olabiliyor
        for s in o["satir"]:
            okul_turu = s["Okul Türü"].strip()
            alan = (s.get("Alan") or "").strip() or None
            dil = (s.get("Yabancı Dil") or "").strip() or None
            if alan and "SINAVSIZ" in alan.upper():
                atlanan += 1  # sınavlı okulun merkezî yerleştirmeye girmeyen programı (e-Okul aynı sayfada listeliyor)
                continue
            anahtar = (o["kod"], okul_turu, dil, alan)
            if anahtar in gorulen:  # aynı okul birden çok listede çıkabiliyor
                continue
            gorulen.add(anahtar)
            sira[o["kod"]] = sira.get(o["kod"], 0) + 1
            # e-Okul, okulun herhangi bir programında hazırlık varsa hazırlık sütunlarını o okulun BÜTÜN satırlarına koyar;
            # sütunun varlığı programın hazırlıklı olduğunu göstermez. Karar: tür adı, yoksa dolu hazırlık hücresi.
            hk = (s.get("Hazırlık Kontenjan") or "").strip()
            hp = (s.get("Hazırlık Puan") or "").strip()
            tl = okul_turu.replace("İ", "i").replace("I", "ı").lower()
            hazirlik = "hazırlık sınıfı bulunmayan" not in tl and (
                "hazırlık sınıfı bulunan" in tl or hp != "" or hk not in ("", "0"))
            # Hazırlıklı programda öğrenci hazırlığa yerleşir; taban ve boş yer o sütunlardadır.
            taban = sayi(hp) if hazirlik else sayi(s.get("9.Sınıf Puan(Emsal Puan-1)"))
            bos = sayi(hk) if hazirlik else sayi(s.get("9.Sınıf Kontenjan"))
            programlar.append({
                "id": f"{o['kod']}-{sira[o['kod']]}",
                "kod": o["kod"], "ad": ad, "il": o["il"], "ilce": ilce, "tur": tur(okul_turu), "turAdi": okul_turu,
                "alan": alan, "dil": dil, "hazirlik": hazirlik,
                "bosKontenjan": None if bos is None else int(bos), "taban": taban,
            })
    programlar.sort(key=lambda p: (p["il"], p["ilce"], p["ad"], p["id"]))
    tamam = DONE.exists()
    veri = {
        "kaynak": "MEB e-Okul – Ortaöğretim Kurumları Taban Puan Bilgileri",
        "okundu": dt.date.fromtimestamp(RAW.stat().st_mtime).isoformat(),
        "tamam": tamam,
        "programlar": programlar,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(veri, ensure_ascii=False, separators=(",", ":")), "utf-8")
    print(f"{len(programlar)} program, {len({p['kod'] for p in programlar})} okul; {atlanan} sınavsız program dışarıda"
          f"{'' if tamam else ' (e-Okul okuması henüz bitmedi; veri eksik)'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
