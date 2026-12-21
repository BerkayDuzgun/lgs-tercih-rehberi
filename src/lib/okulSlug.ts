import { sade, type Program } from "./okul";

/** Adres parçası: Türkçe harfler sadeleşir, harf ve rakam dışı her şey "-" olur */
export const slugla = (s: string) => sade(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const bellek = new WeakMap<Program[], Map<string, string>>();

/**
 * Kurum kodu → okul sayfası adres parçası. Sunucu (sayfa üretimi) ve istemci (ayrıntı penceresi) aynı kuralı kullanır.
 * Kural: okul adı + ilçe (merkez ilçede il). Ad yeri zaten içeriyorsa tekrarlanmaz. Aynı sonucu veren okullar
 * kurum koduyla ayrılır. Yalnız ad, ilçe ve koda bağlıdır: taban ya da sıra değişse de adres değişmez.
 */
export function okulSluglari(l: Program[]): Map<string, string> {
  const hazir = bellek.get(l);
  if (hazir) return hazir;
  const ilk = new Map<string, Program>();
  for (const p of l) if (!ilk.has(p.kod)) ilk.set(p.kod, p);
  const aday = new Map<string, string>(), say = new Map<string, number>();
  for (const [kod, p] of ilk) {
    const ad = slugla(p.ad), ilce = slugla(p.ilce), yer = ilce === "merkez" ? slugla(p.il) : ilce;
    const s = `-${ad}-`.includes(`-${yer}-`) ? ad : `${ad}-${yer}`;
    aday.set(kod, s);
    say.set(s, (say.get(s) ?? 0) + 1);
  }
  const m = new Map<string, string>();
  for (const [kod, s] of aday) m.set(kod, (say.get(s) ?? 0) > 1 ? `${s}-${kod}` : s);
  bellek.set(l, m);
  return m;
}

export const okulYolu = (slug: string) => `/okul/${slug}/`;
