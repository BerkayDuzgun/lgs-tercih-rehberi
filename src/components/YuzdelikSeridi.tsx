import { yuzdeYaz } from "@/lib/bicim";
import { YON_RENK, YON_SINIRLARI, type Yon } from "@/lib/yon";

/**
 * Yüzdelik şeridi: okulun ≈ dilimi ile adayın dilimini 0–100 genel yüzdelik ölçeğinde gösterir.
 * LGS dilimleri çoğunlukla %0–30'da yığıldığı için karekök ölçek kullanılır: konum = √(v/100).
 * x koordinatları yüzde (%) ile verilir: SVG kabın genişliğine uyar, yazılar ve işaretler ölçeklenip bozulmaz.
 * Yalnızca gerçek veriden çizilir; data-okul / data-aday ham değerleri taşır (veri doğrulama testi için).
 */

const KENAR = 2.5; // iki yandan boşluk (%): uçtaki işaretler kesilmesin
const x = (v: number) => KENAR + (100 - 2 * KENAR) * Math.sqrt(Math.min(100, Math.max(0, v)) / 100);
const yx = (v: number) => `${x(v).toFixed(3)}%`;

/** yon() ile aynı sınırlar; burada Program yerine iki dilim değeri var */
function yonDilim(okul: number, aday: number): Yon | null {
  if (aday <= 0) return null;
  const oran = okul / aday;
  return oran < YON_SINIRLARI.iddiali ? "iddiali" : oran < YON_SINIRLARI.guclu ? "hedef" : "guclu";
}

const CENTIKLER = [1, 5, 10, 25, 50, 100];
const CENTIK_KUCUK = [1, 10, 50];

export function YuzdelikSeridi({ okul, aday, kucuk, className }: {
  okul: number | null; aday: number | null; kucuk?: boolean; className?: string;
}) {
  if (okul == null) return <p className={`text-sm text-soluk ${className ?? ""}`}>Taban oluşmamış</p>;

  const y = aday == null ? null : yonDilim(okul, aday);
  const aralikRenk = y ? YON_RENK[y].css : "var(--color-cizgi-koyu)";
  const etiket = `Yüzdelik şeridi: okulun yaklaşık dilimi ${yuzdeYaz(okul)}${aday == null ? "" : `, senin dilimin ${yuzdeYaz(aday)}`}`;

  const H = kucuk ? 20 : 56;
  const eksen = kucuk ? 10 : 30;
  const okulR = kucuk ? 4.5 : 7;
  const aralikK = kucuk ? 4 : 6;
  const xo = x(okul), xa = aday == null ? null : x(aday);
  const senYasla = xa == null ? "middle" : xa < 6 ? "start" : xa > 94 ? "end" : "middle";

  const svg = (
    <svg role="img" aria-label={etiket} data-okul={okul} data-aday={aday ?? undefined}
      width="100%" height={H} className="block overflow-visible text-murekkep" focusable="false">
      {/* Eksen */}
      <line x1={`${KENAR}%`} x2={`${100 - KENAR}%`} y1={eksen} y2={eksen} stroke="var(--color-cizgi-koyu)" strokeWidth={kucuk ? 1.5 : 2} />
      {/* Çentikler (+ normal boyda etiketler) */}
      {(kucuk ? CENTIK_KUCUK : CENTIKLER).map((c) => (
        <g key={c}>
          <line x1={yx(c)} x2={yx(c)} y1={eksen - (kucuk ? 3 : 5)} y2={eksen + (kucuk ? 3 : 5)} stroke="var(--color-cizgi-koyu)" strokeWidth={1} />
          {!kucuk && (
            <text x={yx(c)} y={H - 3} textAnchor={c === 100 ? "end" : "middle"} fontSize={11} fill="var(--color-soluk)" className="sayi">%{c}</text>
          )}
        </g>
      ))}
      {/* Okul ile aday arası aralık çubuğu: rengi yön göstergesine göre */}
      {xa != null && (
        <rect x={`${Math.min(xo, xa).toFixed(3)}%`} y={eksen - aralikK / 2} width={`${Math.abs(xo - xa).toFixed(3)}%`} height={aralikK}
          rx={aralikK / 2} fill={aralikRenk} />
      )}
      {/* Aday: dikey çizgi + "Sen" */}
      {xa != null && (
        <>
          <line x1={`${xa.toFixed(3)}%`} x2={`${xa.toFixed(3)}%`} y1={kucuk ? 2 : 15} y2={kucuk ? H - 2 : eksen + 10}
            stroke="var(--color-murekkep)" strokeWidth={2} />
          {!kucuk && (
            <text x={`${xa.toFixed(3)}%`} y={11} textAnchor={senYasla} fontSize={12} fontWeight={600} fill="var(--color-murekkep)">Sen</text>
          )}
        </>
      )}
      {/* Okul: yuvarlak işaret, yüzey renginde halka ile çizgiden ayrılır */}
      <circle cx={`${xo.toFixed(3)}%`} cy={eksen} r={okulR} fill="var(--color-cam)" stroke="var(--color-yuzey)" strokeWidth={kucuk ? 1.5 : 2} />
    </svg>
  );

  if (kucuk) return (
    <div className={className}>
      {svg}
      <p aria-hidden className="mt-0.5 flex items-center gap-3 text-xs text-soluk">
        <span className="inline-flex items-center gap-1"><i className="inline-block size-2 rounded-full bg-cam" />okulun dilimi</span>
        {aday != null && <span className="inline-flex items-center gap-1"><i className="inline-block h-2.5 w-0.5 bg-murekkep" />sen</span>}
        <span className="ml-auto">← daha iyi</span>
      </p>
    </div>
  );
  return (
    <div className={className}>
      {svg}
      <p className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-soluk">
        <span>← Sola doğru daha iyi dilim</span>
        <span className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5"><i aria-hidden className="inline-block size-2.5 rounded-full bg-cam" />Okul</span>
          {aday != null && <span className="inline-flex items-center gap-1.5"><i aria-hidden className="inline-block h-3 w-0.5 bg-murekkep" />Sen</span>}
        </span>
      </p>
    </div>
  );
}
