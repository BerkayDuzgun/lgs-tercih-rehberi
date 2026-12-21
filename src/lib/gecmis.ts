/** Program.gecmis: önceki yılların MEB yerleştirme tabanı ve yüzdeliği (isteğe bağlı alan; veri hattı eklerse görünür) */
export interface GecmisYil { yil: number; taban: number | null; yuzdelik: number | null }

/** Geçerli geçmiş kayıtları, yıla göre artan; alan yoksa ya da boşsa [] */
export function gecmisi(p: { gecmis?: GecmisYil[] | null }): GecmisYil[] {
  if (!Array.isArray(p.gecmis)) return [];
  const sayi = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? n : null);
  return p.gecmis
    .filter((g) => g && Number.isInteger(g.yil) && (sayi(g.taban) != null || sayi(g.yuzdelik) != null))
    .map((g) => ({ yil: g.yil, taban: sayi(g.taban), yuzdelik: sayi(g.yuzdelik) }))
    .sort((a, b) => a.yil - b.yil);
}
