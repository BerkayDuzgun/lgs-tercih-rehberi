import { TERCIH_SINIRI } from "./store";

/** Paylaşım bağlantısı yalnız program kodlarını sırasıyla taşır (ör. /tercihlerim/?l=750641-1,759587-1); dilim, puan ya da ad gibi kişisel bilgi taşımaz */
export const KOD = /^\d{3,8}-\d{1,2}$/;

export type Okunan = { kodlar: string[]; bozuk: number; fazla: number };
/** ?l= değerini çözer: biçimi bozuk kodlar ve tekrarlar atlanır (sayısı söylenir), sınırı aşan kısım kırpılır */
export function paylasimCoz(l: string): Okunan {
  const parca = l.split(",").map((x) => x.trim()).filter(Boolean);
  const gecerli = [...new Set(parca.filter((x) => KOD.test(x)))];
  return { kodlar: gecerli.slice(0, TERCIH_SINIRI), bozuk: parca.filter((x) => !KOD.test(x)).length, fazla: Math.max(0, gecerli.length - TERCIH_SINIRI) };
}
