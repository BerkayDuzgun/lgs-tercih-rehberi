import { puanYaz, sayiYaz } from "./bicim";
import { yuzdelik } from "./hesap";
import type { OkulTuru, Program } from "./okul";
import { pageMeta } from "./site";
import { sigdir } from "./yerMeta";
import { ILLER, OKULLAR, VERI, type Il, type Okul } from "./yerVerisi";
import { VERI_YILI } from "./yil";

/**
 * YALNIZ DERLEMEDE: okul türü sayfaları (ülke geneli ve il × tür) ile "en yüksek tabanlı 100 lise".
 * Ölçütler README'de "Arama niyeti sayfaları" başlığında yazılıdır; burada değişirse orada da değiştirin.
 */

export const TUR_SIRASI: OkulTuru[] = ["fen", "sosyal", "anadolu", "imam-hatip", "mesleki"];
/** Adres parçası ve arama kalıbındaki çoğul ad (cümle içinde) */
const TUR_AD: Record<OkulTuru, { slug: string; tekil: string; cogul: string; kisaCogul: string }> = {
  fen: { slug: "fen-liseleri", tekil: "fen lisesi", cogul: "fen liseleri", kisaCogul: "fen liseleri" },
  sosyal: { slug: "sosyal-bilimler-liseleri", tekil: "sosyal bilimler lisesi", cogul: "sosyal bilimler liseleri", kisaCogul: "sosyal bilimler liseleri" },
  anadolu: { slug: "anadolu-liseleri", tekil: "Anadolu lisesi", cogul: "Anadolu liseleri", kisaCogul: "Anadolu liseleri" },
  "imam-hatip": { slug: "anadolu-imam-hatip-liseleri", tekil: "Anadolu imam hatip lisesi", cogul: "Anadolu imam hatip liseleri", kisaCogul: "imam hatip liseleri" },
  mesleki: { slug: "mesleki-ve-teknik-anadolu-liseleri", tekil: "mesleki ve teknik Anadolu lisesi", cogul: "mesleki ve teknik Anadolu liseleri", kisaCogul: "meslek liseleri" },
  diger: { slug: "diger", tekil: "diğer okul", cogul: "diğer okullar", kisaCogul: "diğer okullar" },
};

/** İl × tür sayfası ölçütü: en az bu kadar program… */
export const IL_TUR_ESIGI = 5;
/** …bunların en az bu kadarında taban puan oluşmuş… */
export const IL_TUR_TABAN_ESIGI = 3;
/** …ve tür, ilin programlarının en çok bu payı (üstündeyse sayfa il sayfasının tekrarı olurdu) */
export const IL_TUR_PAY = 0.7;
/** …ve programlarının bu paydan fazlası kendi sayfası olan tek bir ilçede değil (öyleyse ilçe sayfası aynı listeyi verir) */
export const IL_TUR_ILCE_PAY = 0.8;
/** …ve en az bu kadar ayrı okul (1–2 okulluk liste, okul sayfasının tekrarı olurdu) */
export const IL_TUR_OKUL_ESIGI = 3;
/** Bir listede gösterilen en çok satır (HTML 150 KB altında kalsın); tamamı süzgeçli aramada. Ülke geneli sayfada il tablosu da olduğu için daha az. */
export const TUR_SATIR = 20;
export const IL_TUR_SATIR = 100;
/** "En yüksek tabanlı" listesindeki okul sayısı (sınırdaki eşit tabanlılar da girer) */
export const EN_YUKSEK_N = 100;

/** Dilim bantları (yaklaşık dilim, üst sınır dahil): tür sayfalarında "bu dilime kadar kaç program" tablosu */
export const DILIM_BANTLARI: [number, number][] = [[0, 1], [1, 5], [5, 10], [10, 25], [25, 50], [50, 100]];
export const bantSay = (l: Program[]) => DILIM_BANTLARI.map(([a, b]) => l.filter((p) => { if (p.taban == null) return false; const d = yuzdelik(p.taban); return d > a && d <= b; }).length);

export const cumleBasi = (s: string) => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);
const tabanSirasi = (a: Program, b: Program) => (b.taban ?? -1) - (a.taban ?? -1) || a.ad.localeCompare(b.ad, "tr");

export interface IlTur { il: Il; programlar: Program[]; /** Kendi sayfası var mı (ölçüt) */ sayfa: boolean }
export interface TurGrubu { tur: OkulTuru; slug: string; tekil: string; cogul: string; kisaCogul: string; programlar: Program[]; iller: IlTur[] }

export const TUR_GRUPLARI: TurGrubu[] = TUR_SIRASI.map((tur) => ({
  tur, ...TUR_AD[tur],
  programlar: VERI.programlar.filter((p) => p.tur === tur).sort(tabanSirasi),
  iller: ILLER.map((il) => {
    const programlar = il.programlar.filter((p) => p.tur === tur);
    const tabanli = programlar.filter((p) => p.taban != null).length;
    const okulSay = new Set(programlar.map((p) => p.kod)).size;
    const ilceTek = Math.max(0, ...il.ilceler.filter((c) => c.sayfa).map((c) => programlar.filter((p) => p.ilce === c.ham).length));
    return { il, programlar, sayfa: programlar.length >= IL_TUR_ESIGI && tabanli >= IL_TUR_TABAN_ESIGI && programlar.length <= il.programlar.length * IL_TUR_PAY && ilceTek <= programlar.length * IL_TUR_ILCE_PAY && okulSay >= IL_TUR_OKUL_ESIGI };
  }).filter((x) => x.programlar.length > 0),
})).filter((g) => g.programlar.length > 0);

export const turYolu = (g: TurGrubu) => `/tur/${g.slug}/`;
export const ilTurYolu = (g: TurGrubu, il: Il) => `/tur/${g.slug}/${il.slug}/`;
export const turBul = (slug: string) => TUR_GRUPLARI.find((g) => g.slug === slug);
/** İl sayfasından il × tür sayfasına: sayfası yoksa undefined */
export const ilTurAdresi = (il: Il, tur: OkulTuru) => {
  const g = TUR_GRUPLARI.find((x) => x.tur === tur);
  return g?.iller.find((x) => x.il === il && x.sayfa) ? ilTurYolu(g, il) : undefined;
};

/** En yüksek tabanlı okullar: her okulun tabanı, programları içinde en yüksek dolu taban. Tabanı olmayan okul girmez. */
const tabanli = OKULLAR.filter((o) => o.taban != null).sort((a, b) => b.taban! - a.taban! || a.ad.localeCompare(b.ad, "tr"));
const sinir = tabanli[EN_YUKSEK_N - 1]?.taban ?? -Infinity;
export const EN_YUKSEK: { okul: Okul; sira: number }[] = tabanli.filter((o) => o.taban! >= sinir)
  .map((okul) => ({ okul, sira: tabanli.filter((x) => x.taban! > okul.taban!).length + 1 }));
export const EN_YUKSEK_YOLU = "/en-yuksek-taban-puanli-liseler/";

/** Site haritasına girenler */
export const TUR_SAYFALARI = ["/tur/", ...TUR_GRUPLARI.flatMap((g) => [turYolu(g), ...g.iller.filter((x) => x.sayfa).map((x) => ilTurYolu(g, x.il))]), EN_YUKSEK_YOLU];

/** Başlık en çok 60, açıklama en çok 155 karakter; sayılar sayfadaki veriyle aynı */
export function turMeta(g: TurGrubu, il?: Il) {
  const l = il ? g.iller.find((x) => x.il === il)!.programlar : g.programlar;
  const yer = il ? `${il.ad} ` : "";
  const ad = yer + g.cogul, kisa = yer + g.kisaCogul;
  const baslik = sigdir([`${ad} taban puanları ${VERI_YILI} – Lise Yolu`, `${ad} taban puanları ${VERI_YILI}`, `${kisa} taban puanları ${VERI_YILI} – Lise Yolu`, `${kisa} taban puanları ${VERI_YILI}`, `${kisa} taban puanları`].map(cumleBasi), 60);
  const d = l.filter((p) => p.taban != null);
  const sayi = `${sayiYaz(new Set(l.map((p) => p.kod)).size)} okul, ${sayiYaz(l.length)} program`;
  const aralik = d.length > 1 ? ` Tabanlar ${puanYaz(d.at(-1)!.taban)}–${puanYaz(d[0]!.taban)}.` : "";
  const g2 = " e-Okul'daki güncel veri.";
  const aciklama = sigdir([
    `${cumleBasi(ad)} LGS taban puanları ve yaklaşık yüzdelik dilimleri: ${sayi}.${aralik}${g2}`,
    `${cumleBasi(ad)} LGS taban puanları ve yaklaşık yüzdelik dilimleri: ${sayi}.${aralik}`,
    `${cumleBasi(kisa)} LGS taban puanları ve yüzdelik dilimleri: ${sayi}.${aralik}`,
  ], 155);
  return pageMeta(baslik, aciklama, il ? ilTurYolu(g, il) : turYolu(g));
}
