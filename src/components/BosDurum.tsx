import { AMBLEM_PATHS, AMBLEM_VIEWBOX } from "./BrandLogo";

/** Boş sonuç çizimi: amblemin iki yüzü kesik çizgiyle, aradaki yol kapalı (sonuç yok) */
export function BosDurum({ cumle, eylem, eylemAd, ek, not }: { cumle: string; eylem?: () => void; eylemAd?: string; ek?: React.ReactNode; not?: React.ReactNode }) {
  return (
    <div className="giris-anim flex flex-col items-center border border-dashed border-cizgi-koyu bg-yuzey px-4 py-10 text-center">
      <svg viewBox={AMBLEM_VIEWBOX} className="size-20 text-soluk" aria-hidden>
        {AMBLEM_PATHS.map((y) => (
          <path key={y.d} d={y.d} fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 1.6" strokeLinejoin="round"
            className={y.rol === "vurgu" ? "text-terra" : undefined} />
        ))}
        <path d="M14.5 27H17.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <p className="mt-4 max-w-sm font-semibold">{cumle}</p>
      {eylem && <button className="dugme-ana mt-4" onClick={eylem}>{eylemAd}</button>}
      {ek && <div className="mt-3 flex flex-wrap justify-center gap-2">{ek}</div>}
      {not && <p className="mt-4 max-w-md text-[15px] text-soluk" data-testid="bos-not">{not}</p>}
    </div>
  );
}
