import { puanYaz, sayiYaz } from "./bicim";
import type { Program } from "./okul";
import { pageMeta } from "./site";

/** Arama sonucunda kesilmesin: başlık en çok 60, açıklama en çok 155 karakter */
export function yerMeta(ad: string, l: Program[], yol: string) {
  const baslik = ["LGS taban puanları ve yüzdelikler 2026 – Lise Yolu", "LGS taban puanları 2026 – Lise Yolu", "LGS taban puanları 2026"]
    .map((x) => `${ad} ${x}`).find((x) => x.length <= 60) ?? ad;
  const d = l.filter((p) => p.taban != null), ust = d[0]?.taban, alt = d.at(-1)?.taban;
  const aralik = d.length > 1 ? ` Tabanlar ${puanYaz(alt)}–${puanYaz(ust)}.` : "";
  return pageMeta(baslik,
    `${ad} liselerinin e-Okul'daki güncel LGS taban puanları ve yaklaşık yüzdelik dilimleri: ${sayiYaz(l.length)} program.${aralik}`, yol);
}
