import { puanYaz, yuzdeYaz } from "@/lib/bicim";
import { gecmisi, type GecmisYil, type Program } from "@/lib/okul";

/** Çizgide gösterilecek ölçü: en az iki yılda yüzdelik varsa yüzdelik (küçük = daha çok aranan, yukarıda), yoksa taban */
function olcu(l: GecmisYil[]) {
  const yd = l.filter((g) => g.yuzdelik != null);
  if (yd.length >= 2) return { tur: "yuzdelik" as const, noktalar: yd.map((g) => ({ yil: g.yil, v: g.yuzdelik! })) };
  const tb = l.filter((g) => g.taban != null);
  if (tb.length >= 2) return { tur: "taban" as const, noktalar: tb.map((g) => ({ yil: g.yil, v: g.taban! })) };
  return null;
}

const G = 280, Y = 76, SOL = 14, SAG = 14, UST = 12, ALT = 22;

/** Tek seri küçük çizgi: yıl başına bir nokta, her noktada başlık (üzerine gelince) */
function Cizgi({ l }: { l: GecmisYil[] }) {
  const o = olcu(l);
  if (!o) return null;
  const { noktalar: n, tur } = o;
  const vs = n.map((d) => d.v);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
  const ilk = n[0]!, son = n[n.length - 1]!;
  const yil0 = ilk.yil, yil1 = son.yil;
  const x = (yil: number) => SOL + ((yil - yil0) / Math.max(1, yil1 - yil0)) * (G - SOL - SAG);
  // yüzdelikte küçük değer yukarıda, tabanda büyük değer yukarıda: ikisinde de "yukarı = daha çok aranan"
  const oran = (v: number) => (v - lo) / (hi - lo);
  const y = (v: number) => UST + (tur === "yuzdelik" ? oran(v) : 1 - oran(v)) * (Y - UST - ALT);
  const yaz = (v: number) => (tur === "yuzdelik" ? yuzdeYaz(v) : puanYaz(v));
  const ad = tur === "yuzdelik" ? "yüzdelik dilim" : "taban puan";
  const etiket = `Yıllara göre ${ad}: ${n.map((d) => `${d.yil} ${yaz(d.v)}`).join(", ")}`;
  return (
    <figure className="mt-2">
      <svg role="img" aria-label={etiket} data-testid="gecmis-cizgi" data-olcu={tur} viewBox={`0 0 ${G} ${Y}`} className="block h-auto w-full max-w-xs overflow-visible" focusable="false">
        <line x1={SOL} x2={G - SAG} y1={Y - ALT + 6} y2={Y - ALT + 6} stroke="var(--color-cizgi)" strokeWidth={1} />
        <polyline points={n.map((d) => `${x(d.yil).toFixed(1)},${y(d.v).toFixed(1)}`).join(" ")} fill="none" stroke="var(--color-cam)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {n.map((d) => (
          <g key={d.yil}>
            <circle cx={x(d.yil)} cy={y(d.v)} r={4} fill="var(--color-cam)" stroke="var(--color-yuzey)" strokeWidth={2} />
            <circle cx={x(d.yil)} cy={y(d.v)} r={12} fill="transparent"><title>{`${d.yil}: ${yaz(d.v)}`}</title></circle>
          </g>
        ))}
        {[ilk, son].map((d, i) => (
          <text key={d.yil} x={x(d.yil)} y={Y - 2} textAnchor={i === 0 ? "start" : "end"} dx={i === 0 ? -SOL + 2 : SAG - 2} className="sayi fill-soluk" fontSize={11}>{d.yil}</text>
        ))}
      </svg>
      <figcaption className="mt-1 text-xs text-soluk">
        Çizgi: {ad}{tur === "yuzdelik" ? " (yukarı = daha küçük dilim, daha çok aranan)" : " (yukarı = daha yüksek taban)"}
      </figcaption>
    </figure>
  );
}

/** Önceki yılların yerleştirme tabanı/yüzdeliği. Program'da gecmis alanı yoksa hiçbir şey çizmez. */
export function GecmisTaban({ p, kaynak }: { p: Pick<Program, "gecmis">; kaynak?: string }) {
  const l = gecmisi(p);
  if (l.length === 0) return null;
  return (
    <section className="mt-5" data-testid="gecmis" aria-label="Önceki yıllar">
      <h3 className="etiket mb-1">Önceki yıllar · yerleştirme</h3>
      <Cizgi l={l} />
      <table className="sayi mt-2 w-full max-w-xs text-right text-sm" data-testid="gecmis-tablo">
        <thead className="text-soluk">
          <tr className="border-b border-cizgi">
            <th scope="col" className="py-1 text-left font-medium">Yıl</th>
            <th scope="col" className="font-medium">Taban</th>
            <th scope="col" className="font-medium">Yüzdelik</th>
          </tr>
        </thead>
        <tbody>
          {[...l].reverse().map((g) => (
            <tr key={g.yil} className="border-b border-cizgi">
              <th scope="row" className="py-1 text-left font-medium">{g.yil}</th>
              <td>{puanYaz(g.taban)}</td>
              <td>{yuzdeYaz(g.yuzdelik)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-1 text-xs text-soluk">
        Geçmiş yıl tabanı, bu yılki emsal puanla aynı şey değildir; yalnız eğilimi gösterir.{kaynak ? ` Kaynak: ${kaynak}.` : ""}
      </p>
    </section>
  );
}

