import { baslik, girdiYaz } from "./bicim";
import { sade, type OkulTuru, type Program } from "./okul";
import { liste, sayiOku, type UrlKodlayici } from "./urlDurum";
import { YON_SIRASI, yon, type Yon } from "./yon";

/** Lise arama ekranının durumu; tamamı adres çubuğuna yazılır (?dilim=3,5&il=Konya&ilce=Selçuklu,Meram) */
export type Hazirlik = "hepsi" | "var" | "yok";
export type Siralama = "taban" | "taban-artan" | "kontenjan" | "kontenjan-artan" | "ad" | "ad-ters" | "yer";
export type Gorunum = "kart" | "tablo";
export interface Arama {
  /** Adayın genel yüzdelik dilimi, ör. 3.45 */ dilim: number | null;
  /** Veri biçiminde (BÜYÜK HARF) il */ il: string | null;
  ilce: string[];
  tur: OkulTuru[];
  dil: string[];
  hazirlik: Hazirlik;
  yon: Yon[];
  q: string;
  sira: Siralama;
  /** Kart veya tablo görünümü */ gorunum: Gorunum;
  /** Açık ayrıntının program kimliği (Program.id); paylaşılabilir: ?ayrinti=750641-1 */ ayrinti: string | null;
}
export const ARAMA_ILK: Arama = { dilim: null, il: null, ilce: [], tur: [], dil: [], hazirlik: "hepsi", yon: [], q: "", sira: "taban", gorunum: "kart", ayrinti: null };

export const SIRALAR: [Siralama, string][] = [["taban", "Taban: yüksekten düşüğe"], ["taban-artan", "Taban: düşükten yükseğe"], ["kontenjan", "Boş yer: çoktan aza"], ["kontenjan-artan", "Boş yer: azdan çoğa"], ["ad", "Okul adı (A–Z)"], ["ad-ters", "Okul adı (Z–A)"], ["yer", "İlçe / il (A–Z)"]];
const TUR_KODLARI: OkulTuru[] = ["fen", "sosyal", "anadolu", "imam-hatip", "mesleki", "diger"];
const buyuk = (s: string) => s.toLocaleUpperCase("tr");

export const ARAMA_URL: UrlKodlayici<Arama> = {
  yaz: (d) => ({
    dilim: d.dilim == null ? undefined : girdiYaz(d.dilim),
    il: d.il ? baslik(d.il) : undefined,
    ilce: d.ilce.map(baslik),
    tur: d.tur,
    dil: d.dil,
    hazirlik: d.hazirlik === "hepsi" ? undefined : d.hazirlik,
    yon: d.yon,
    q: d.q.trim() || undefined,
    sira: d.sira === "taban" ? undefined : d.sira,
    gorunum: d.gorunum === "kart" ? undefined : d.gorunum,
    ayrinti: d.ayrinti ?? undefined,
  }),
  oku: (p, v) => {
    const dilim = sayiOku(p, "dilim");
    const hz = p.get("hazirlik"), sira = p.get("sira");
    return {
      dilim: dilim != null && dilim > 0 && dilim <= 100 ? dilim : v.dilim,
      il: p.get("il") ? buyuk(p.get("il")!) : null,
      ilce: liste(p, "ilce").map(buyuk),
      tur: liste(p, "tur").filter((t): t is OkulTuru => (TUR_KODLARI as string[]).includes(t)),
      dil: liste(p, "dil"),
      hazirlik: hz === "var" || hz === "yok" ? hz : "hepsi",
      yon: liste(p, "yon").filter((t): t is Yon => (YON_SIRASI as string[]).includes(t)),
      q: p.get("q") ?? "",
      sira: SIRALAR.some(([k]) => k === sira) ? (sira as Siralama) : "taban",
      gorunum: p.get("gorunum") === "tablo" ? "tablo" : "kart",
      ayrinti: p.get("ayrinti") || null,
    };
  },
};

/** Etkin süzgeç sayısı (il ve arama metni hariç) */
export const suzgecSayisi = (d: Arama) => d.ilce.length + d.tur.length + d.dil.length + d.yon.length + (d.hazirlik !== "hepsi" ? 1 : 0);

/** Arama anahtarı: Türkçe harf ve büyük/küçük farkı yok sayılır */
export const anahtar = (p: Program) => sade(`${p.ad} ${p.ilce} ${p.il} ${p.kod}`);

export function suz(programlar: Program[], d: Arama, anahtarlar: Map<string, string>): Program[] {
  const terimler = sade(d.q).split(" ").filter(Boolean);
  const l = programlar.filter((p) =>
    (!d.il || p.il === d.il) &&
    (!d.ilce.length || d.ilce.includes(p.ilce)) &&
    (!d.tur.length || d.tur.includes(p.tur)) &&
    (!d.dil.length || (p.dil != null && d.dil.includes(p.dil))) &&
    (d.hazirlik === "hepsi" || p.hazirlik === (d.hazirlik === "var")) &&
    (!d.yon.length || d.dilim == null || d.yon.includes(yon(p, d.dilim)!)) &&
    terimler.every((t) => anahtarlar.get(p.id)?.includes(t)));
  const t = (p: Program, y: 1 | -1) => (p.taban == null ? Infinity : y * p.taban);
  const k = (p: Program, y: 1 | -1) => (p.bosKontenjan == null ? Infinity : y * p.bosKontenjan);
  const s = (a: string, b: string) => a.localeCompare(b, "tr");
  return l.sort((a, b) => {
    switch (d.sira) {
      case "ad": return s(a.ad, b.ad);
      case "ad-ters": return s(b.ad, a.ad);
      case "yer": return s(a.il, b.il) || s(a.ilce, b.ilce) || s(a.ad, b.ad);
      case "kontenjan": return k(a, -1) - k(b, -1);
      case "kontenjan-artan": return k(a, 1) - k(b, 1);
      case "taban-artan": return t(a, 1) - t(b, 1);
      default: return t(a, -1) - t(b, -1);
    }
  });
}
