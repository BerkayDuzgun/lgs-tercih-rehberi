import { readFileSync } from "node:fs";
import { join } from "node:path";
import { baslik, tarihYaz } from "./bicim";
import type { OkulVerisi, Program } from "./okul";
import { okulSluglari, okulYolu, slugla as slug } from "./okulSlug";

/** YALNIZ DERLEMEDE (sunucu bileşenleri): il ve ilçe sayfalarının verisi. İstemci bileşeninden içe aktarmayın. */
export const VERI = JSON.parse(readFileSync(join(process.cwd(), "public", "data", "okullar.json"), "utf8")) as OkulVerisi;

/** Bir sayfada gösterilen en çok satır: HTML 150 KB altında kalsın (yalnız İstanbul'u etkiler) */
export const SATIR_SINIRI = 120;
/** İlçe sayfası eşiği: daha az programda sayfa, il sayfasının tekrarı olurdu */
const ILCE_ESIGI = 5;
/** Tamamı il sayfasına sığmayan ilde ilçe eşiği daha düşük */
const BUYUK_IL_ESIGI = 3;

interface Yer { ad: string; slug: string; ham: string; programlar: Program[] }
export interface Ilce extends Yer { /** Kendi sayfası var mı */ sayfa: boolean }
export interface Il extends Yer { ilceler: Ilce[] }

const trSira = (a: { ad: string }, b: { ad: string }) => a.ad.localeCompare(b.ad, "tr");
const grupla = (l: Program[], f: (p: Program) => string) => {
  const m = new Map<string, Program[]>();
  for (const p of l) { const k = f(p); const v = m.get(k); if (v) v.push(p); else m.set(k, [p]); }
  return [...m];
};
/** Taban yüksekten düşüğe; tabanı oluşmamışlar sonda */
const tabanSirasi = (a: Program, b: Program) => (b.taban ?? -1) - (a.taban ?? -1) || a.ad.localeCompare(b.ad, "tr");

export const ILLER: Il[] = grupla(VERI.programlar, (p) => p.il).map(([ham, l]) => {
  const programlar = [...l].sort(tabanSirasi);
  const esik = programlar.length > SATIR_SINIRI ? BUYUK_IL_ESIGI : ILCE_ESIGI;
  const ilceler = grupla(programlar, (p) => p.ilce).map(([h, pl]): Ilce => ({
    ad: baslik(h), ham: h, slug: slug(h), programlar: pl,
    // İlin neredeyse tamamı tek ilçedeyse ayrı sayfa aynı içeriği tekrar ederdi
    sayfa: pl.length >= esik && pl.length <= programlar.length * 0.7,
  })).sort(trSira);
  return { ad: baslik(ham), ham, slug: slug(ham), programlar, ilceler };
}).sort(trSira);

export const ilYolu = (il: Yer) => `/il/${il.slug}/`;
export const ilceYolu = (il: Yer, ilce: Yer) => `/il/${il.slug}/${ilce.slug}/`;
/** "Çankaya (Ankara)", merkez ilçede "Adıyaman Merkez" */
export const ilceAdi = (il: Yer, ilce: Yer) => (ilce.ad === "Merkez" ? `${il.ad} Merkez` : `${ilce.ad} (${il.ad})`);
/** Site haritasına giren il ve ilçe adresleri */
export const YER_SAYFALARI = ["/il/", ...ILLER.flatMap((il) => [ilYolu(il), ...il.ilceler.filter((x) => x.sayfa).map((x) => ilceYolu(il, x))])];

/** Okul sayfası: aynı kurum kodlu programlar tek okuldur (programlar taban sırasında) */
export interface Okul { kod: string; slug: string; ad: string; il: Il; ilce: Ilce; programlar: Program[]; /** en yüksek dolu taban */ taban: number | null }
const SLUG = okulSluglari(VERI.programlar);
export const OKULLAR: Okul[] = ILLER.flatMap((il) => il.ilceler.flatMap((ilce) => grupla(ilce.programlar, (p) => p.kod).map(([kod, pl]): Okul => ({
  kod, slug: SLUG.get(kod)!, ad: pl[0]!.ad, il, ilce, programlar: pl, taban: pl[0]!.taban,
}))));
/** Okulun tabanının yer içindeki sırası (yalnız tabanı olan okullar arasında): kendisinden yüksek tabanlı okul sayısı + 1. OKULLAR ilçe adına göre dizili olduğundan sıra dizideki yerden alınmaz. */
export function sira(o: Okul, l: Okul[]) {
  const d = l.filter((x) => x.taban != null);
  return { k: o.taban == null ? 0 : d.filter((x) => x.taban! > o.taban!).length + 1, n: d.length };
}
export const okulBul = (slug: string) => OKULLAR.find((o) => o.slug === slug);
/** Program kimliğinden okul sayfası adresi (il ve ilçe tablolarındaki bağlantılar) */
export const programOkulYolu = (p: Program) => okulYolu(SLUG.get(p.kod)!);
export const OKUL_SAYFALARI = OKULLAR.map((o) => okulYolu(o.slug));
/** Her ana sayfa türünün ilk ekranındaki kaynak ve tarih etiketi */
export const VERI_ETIKETI = `MEB e-Okul · son okuma ${tarihYaz(VERI.okundu)}`;
