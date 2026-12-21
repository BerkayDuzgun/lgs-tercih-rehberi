import { yuzdelik } from "./hesap";
import type { Program } from "./okul";

/**
 * Yön göstergesi: okulun e-Okul'daki güncel tabanına karşılık gelen yaklaşık yüzdelik dilim ile adayın dilimi kıyaslanır.
 * Bu bir yerleşme tahmini DEĞİLDİR; tabanlar nakillerle ve yıldan yıla değişir. Sınırlar yalnızca burada tanımlanır.
 * oran = okulun dilimi / adayın dilimi (dilimde küçük daha iyidir)
 */
export const YON_SINIRLARI = {
  /** oran bunun altındaysa okul, adaydan belirgin biçimde daha iyi dilimden öğrenci almış: İddialı */
  iddiali: 0.7,
  /** oran bu değer ve üstündeyse okul, adayın diliminin rahatça gerisinde: Güçlü ihtimal */
  guclu: 1.3,
} as const;

export type Yon = "iddiali" | "hedef" | "guclu";
export const YONLER: Record<Yon, { ad: string; aciklama: string }> = {
  iddiali: { ad: "İddialı", aciklama: `Okulun yaklaşık dilimi seninkinin ${String(YON_SINIRLARI.iddiali).replace(".", ",")} katından daha iyi` },
  hedef: { ad: "Hedef", aciklama: `Okulun dilimi seninkinin ${String(YON_SINIRLARI.iddiali).replace(".", ",")}–${String(YON_SINIRLARI.guclu).replace(".", ",")} katı arasında` },
  guclu: { ad: "Güçlü ihtimal", aciklama: `Okulun dilimi seninkinin ${String(YON_SINIRLARI.guclu).replace(".", ",")} katı veya daha geride` },
};
export const YON_SIRASI: Yon[] = ["iddiali", "hedef", "guclu"];

/** Yön renkleri tek yerde (globals.css --color-yon-*): şerit, dolgu ve SVG için. Renk tek başına anlam taşımaz; her zaman YONLER[y].ad ile birlikte kullanın. */
export const YON_RENK: Record<Yon, { serit: string; zemin: string; css: string }> = {
  iddiali: { serit: "border-l-yon-iddiali", zemin: "bg-yon-iddiali", css: "var(--color-yon-iddiali)" },
  hedef: { serit: "border-l-yon-hedef", zemin: "bg-yon-hedef", css: "var(--color-yon-hedef)" },
  guclu: { serit: "border-l-yon-guclu", zemin: "bg-yon-guclu", css: "var(--color-yon-guclu)" },
};

/** Okulun tabanına karşılık gelen yaklaşık genel yüzdelik (2026 eğrisi); taban yoksa null */
export const okulDilimi = (p: Program) => (p.taban == null ? null : yuzdelik(p.taban));

/** Adayın dilimi veya okulun tabanı yoksa null */
export function yon(p: Program, adayDilimi: number | null): Yon | null {
  const o = okulDilimi(p);
  if (o == null || adayDilimi == null || adayDilimi <= 0) return null;
  const oran = o / adayDilimi;
  return oran < YON_SINIRLARI.iddiali ? "iddiali" : oran < YON_SINIRLARI.guclu ? "hedef" : "guclu";
}

/** Okul, adayın diliminden daha iyi bir dilimden mi öğrenci almış? (risk uyarısı için) */
export const adaydanIyi = (p: Program, adayDilimi: number) => {
  const o = okulDilimi(p);
  return o != null && o < adayDilimi;
};
