import veri from "../veri/takvim.json" with { type: "json" };

/**
 * LGS takvimi: tarihler yalnız src/veri/takvim.json'dan gelir (MEB ÖDSGM'nin resmî sınav uygulama takvimi).
 * MEB'in henüz açıklamadığı adımın tarihi null'dır; uydurulmaz. tests/takvim.test.ts tarihleri ham PDF'ten yeniden okur.
 */
export interface Adim {
  id: string; ad: string; tarih: string | null;
  tur?: string; satir?: number; kod?: string; belgeAdi?: string;
}
export interface Takvim {
  yil: number;
  kaynak: { ad: string; url: string; dosya: string; sha256: string; belgeTarihi: string; indirildi: string };
  adimlar: Adim[];
}
export const TAKVIM = veri as Takvim;
export const SINAV = TAKVIM.adimlar.find((a) => a.id === "sinav")!;

/** Türkiye saatine göre bugün, YYYY-AA-GG */
export const bugunTR = (d = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

/** İki YYYY-AA-GG arasındaki gün sayısı (b − a) */
export const gunFarki = (a: string, b: string) =>
  Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 864e5);

/** "13 Haziran 2027 Pazar": saat dilimi kaymasın diye UTC gece yarısıyla */
export const gunYaz = (iso: string) =>
  new Intl.DateTimeFormat("tr-TR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

export type Siradaki =
  | { durum: "yaklasan"; adim: Adim; kalan: number }
  | { durum: "bugun"; adim: Adim }
  | { durum: "gecti"; son: Adim };

/** Bugüne göre tarihi belli ilk gelecek adım; hepsi geçtiyse son tarihli adım */
export function siradaki(adimlar: Adim[], bugun: string): Siradaki | null {
  const t = adimlar.filter((a): a is Adim & { tarih: string } => a.tarih != null).sort((a, b) => a.tarih.localeCompare(b.tarih));
  if (!t.length) return null;
  for (const a of t) {
    if (a.tarih === bugun) return { durum: "bugun", adim: a };
    if (a.tarih > bugun) return { durum: "yaklasan", adim: a, kalan: gunFarki(bugun, a.tarih) };
  }
  return { durum: "gecti", son: t.at(-1)! };
}
