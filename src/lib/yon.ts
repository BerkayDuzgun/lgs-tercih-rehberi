import { yuzdeYaz } from "./bicim";
import { yuzdelik } from "./hesap";
import type { Program } from "./okul";

/**
 * Yön göstergesi: okulun e-Okul'daki güncel tabanına karşılık gelen yaklaşık yüzdelik dilim ile adayın dilimi kıyaslanır.
 * Bu bir yerleşme tahmini DEĞİLDİR; tabanlar nakillerle ve yıldan yıla değişir. Sınırlar yalnızca burada tanımlanır.
 * oran = okulun dilimi / adayın dilimi (dilimde küçük daha iyidir)
 */
export const YON_SINIRLARI = {
  /**
   * oran bunun altındaysa okulun dilimi adayınkinin yarısından küçük: Çok zor. Sitenin yorumudur; gerekçe README'de
   * ("Çok zor" kademesi). 0,5, İddialı sınırının bir adım daha ötesidir (0,7 × 0,7 ≈ 0,49) ve 2026 dağılımında
   * aday %3 dilimdeyken (≈450 puan) tabanın yaklaşık 22 puan, %10 dilimdeyken (≈400 puan) yaklaşık 33 puan üstüne karşılık gelir.
   */
  cokZor: 0.5,
  /** oran bunun altındaysa okul, adaydan belirgin biçimde daha iyi dilimden öğrenci almış: İddialı */
  iddiali: 0.7,
  /** oran bu değer ve üstündeyse okul, adayın diliminin rahatça gerisinde: Güçlü ihtimal */
  guclu: 1.3,
} as const;

export type Yon = "cokzor" | "iddiali" | "hedef" | "guclu";
/** Sade dil: kat/oran yerine puan karşılaştırması. Dilim bilinince yonAciklama sınırları sayıyla verir. */
export const YONLER: Record<Yon, { ad: string; aciklama: string }> = {
  cokzor: { ad: "Çok zor", aciklama: "Okulun tabanı senin puanının çok üstünde: okulun dilimi seninkinin yarısından küçük" },
  iddiali: { ad: "İddialı", aciklama: "Okulun tabanı senin puanının belirgin biçimde üstünde" },
  hedef: { ad: "Hedef", aciklama: "Okulun tabanı senin puanına yakın: biraz üstünde ya da biraz altında olabilir" },
  guclu: { ad: "Güçlü ihtimal", aciklama: "Okulun tabanı senin puanının rahatça altında" },
};

/** Adayın dilimiyle somut sınırlar: "dilimin %3,03 ise okulun dilimi %2,12–%3,94 arası" */
export function yonAciklama(y: Yon, aday: number | null): string {
  if (aday == null || aday <= 0) return YONLER[y].aciklama;
  const c = yuzdeYaz(aday * YON_SINIRLARI.cokZor), a = yuzdeYaz(aday * YON_SINIRLARI.iddiali), g = yuzdeYaz(aday * YON_SINIRLARI.guclu);
  return y === "cokzor" ? `Okulun yaklaşık dilimi ${c} ya da daha küçük, yani seninkinin yarısından küçük; tabanı senin puanının çok üstünde`
    : y === "iddiali" ? `Okulun yaklaşık dilimi ${c} ile ${a} arası; tabanı senin puanının belirgin biçimde üstünde`
    : y === "hedef" ? `Okulun yaklaşık dilimi ${a} ile ${g} arası; tabanı puanına yakın, biraz üstünde ya da altında olabilir`
      : `Okulun yaklaşık dilimi ${g} ya da daha büyük; tabanı senin puanının rahatça altında`;
}
export const YON_SIRASI: Yon[] = ["cokzor", "iddiali", "hedef", "guclu"];

/** Denge uyarısı: tabanı olan okulların yarısından fazlası Çok zor mu? */
export const cokZorCogu = (d: Record<Yon, number>, tabanli: number) => tabanli > 0 && d.cokzor * 2 > tabanli;

/** Boş yön sayacı (dağılım tabloları için) */
export const bosYonSayaci = (): Record<Yon, number> => ({ cokzor: 0, iddiali: 0, hedef: 0, guclu: 0 });

/** Yön renkleri tek yerde (globals.css --color-yon-*): şerit, dolgu ve SVG için. Renk tek başına anlam taşımaz; her zaman YONLER[y].ad ile birlikte kullanın. */
export const YON_RENK: Record<Yon, { serit: string; zemin: string; css: string }> = {
  cokzor: { serit: "border-l-yon-cokzor", zemin: "bg-yon-cokzor", css: "var(--color-yon-cokzor)" },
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
  return oranYonu(o / adayDilimi);
}

/** Tek ölçüt: oran = okulun dilimi / adayın dilimi */
export function oranYonu(oran: number): Yon {
  return oran < YON_SINIRLARI.cokZor ? "cokzor" : oran < YON_SINIRLARI.iddiali ? "iddiali" : oran < YON_SINIRLARI.guclu ? "hedef" : "guclu";
}

/** Okul, adayın diliminden daha iyi bir dilimden mi öğrenci almış? (risk uyarısı için) */
export const adaydanIyi = (p: Program, adayDilimi: number) => {
  const o = okulDilimi(p);
  return o != null && o < adayDilimi;
};
