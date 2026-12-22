import type { Program } from "./okul";
import { yon } from "./yon";

/** "Hangi illerde?" sayımı: il → { n: program sayısı, u: dilime göre Hedef ya da Güçlü ihtimal olanlar }.
 * Dilim varsa uygun sayısına, sonra program sayısına, sonra ada göre (tr) sıralı. */
export function ilDagilimi(liste: Program[], dilim: number | null): [string, { n: number; u: number }][] {
  const m = new Map<string, { n: number; u: number }>();
  for (const p of liste) {
    const x = m.get(p.il) ?? { n: 0, u: 0 };
    x.n++;
    const y = yon(p, dilim);
    if (y === "hedef" || y === "guclu") x.u++;
    m.set(p.il, x);
  }
  return [...m].sort((a, b) => (dilim != null ? b[1].u - a[1].u : 0) || b[1].n - a[1].n || a[0].localeCompare(b[0], "tr"));
}
