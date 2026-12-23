import { puanYaz, sayiYaz, yuzdeYaz } from "./bicim";
import { yuzdelik } from "./hesap";
import { okulYolu } from "./okulSlug";
import { OKULLAR, type Okul } from "./yerVerisi";
import type { Program } from "./okul";
import { pageMeta } from "./site";
import { VERI_YILI } from "./yil";

/** Arama kalıbı "<il> liseleri taban puanları": başlık en çok 60, açıklama en çok 155 karakter */
export function yerMeta(ad: string, l: Program[], yol: string) {
  const baslik = sigdir([`liseleri LGS taban puanları ${VERI_YILI} – Lise Yolu`, `liseleri taban puanları ${VERI_YILI} – Lise Yolu`, `liseleri taban puanları ${VERI_YILI}`, "lise taban puanları"].map((x) => `${ad} ${x}`), 60);
  const d = l.filter((p) => p.taban != null), ust = d[0], alt = d.at(-1)?.taban;
  const sayi = `${sayiYaz(new Set(l.map((p) => p.kod)).size)} okul, ${sayiYaz(l.length)} program`;
  const aralik = d.length > 1 ? ` Tabanlar ${puanYaz(alt)}–${puanYaz(ust?.taban)}.` : "";
  const enUst = ust ? ` En yüksek: ${ust.ad}.` : "";
  const g = " e-Okul'daki güncel veri.";
  return pageMeta(baslik, sigdir([
    `${ad} liseleri LGS taban puanları ve yaklaşık yüzdelik dilimleri: ${sayi}.${aralik}${enUst}${g}`,
    `${ad} liseleri LGS taban puanları ve yaklaşık yüzdelik dilimleri: ${sayi}.${aralik}${enUst}`,
    `${ad} liseleri LGS taban puanları ve yaklaşık yüzdelik dilimleri: ${sayi}.${aralik}${g}`,
    `${ad} liseleri LGS taban puanları ve yaklaşık yüzdelikleri: ${sayi}.${aralik}`,
  ], 155), yol);
}

/** Arama kalıbında yaygın kısaltmalar: başlık 60 karaktere sığmazsa */
const kisalt = (s: string) => s.replace(/Mesleki ve Teknik Anadolu Lisesi/g, "MTAL").replace(/Anadolu İmam Hatip Lisesi/g, "AİHL").replace(/Sosyal Bilimler Lisesi/g, "SBL");
export const sigdir = (l: string[], sinir: number) => l.find((x) => [...x].length <= sinir) ?? `${[...l.at(-1)!].slice(0, sinir - 1).join("")}…`;
const adSayisi = new Map<string, number>();
for (const o of OKULLAR) adSayisi.set(o.ad, (adSayisi.get(o.ad) ?? 0) + 1);

export function okulMeta(o: Okul) {
  const yer = o.ilce.ad === "Merkez" ? o.il.ad : o.ilce.ad;
  // Aynı adlı okullarda başlık yerle ayrılır
  const ad = (adSayisi.get(o.ad) ?? 0) > 1 ? `${o.ad} (${yer})` : o.ad, k = kisalt(ad);
  const baslik = sigdir([`${ad} taban puanı ${VERI_YILI} – Lise Yolu`, `${ad} taban puanı ${VERI_YILI}`, `${k} taban puanı ${VERI_YILI}`, `${k} taban puanı`, k], 60);
  const p = o.programlar[0]!, yerTam = o.ilce.ad === "Merkez" ? `${o.il.ad} Merkez` : `${o.ilce.ad}/${o.il.ad}`;
  const puan = p.taban == null ? "LGS taban puanı henüz oluşmadı" : `LGS taban puanı ${puanYaz(p.taban)}, yaklaşık ${yuzdeYaz(yuzdelik(p.taban))} dilim`;
  const ek = [" e-Okul'daki güncel taban, boş yer, hazırlık ve dil bilgisi.", " e-Okul'daki güncel taban ve boş yer.", ""];
  const aciklama = sigdir(ek.flatMap((e) => [`${o.ad} (${yerTam}) ${puan}.${e}`, `${k} (${yerTam}) ${puan}.${e}`]), 155);
  return pageMeta(baslik, aciklama, okulYolu(o.slug));
}
