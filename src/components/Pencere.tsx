"use client";
import { ArrowLeft, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

let acikSayisi = 0; // iç içe pencerelerde sayfa kaydırması en son kapananla açılır

/** Sayfa kaydırmasını kilitler. iOS Safari yalnızca body kilidini yok saydığı için html de kilitlenir;
 *  masaüstünde kaybolan kaydırma çubuğunun yeri doldurulur ki sayfa yana kaymasın. */
function kilitle() {
  if (acikSayisi++ > 0) return;
  const h = document.documentElement, b = document.body;
  const cubuk = window.innerWidth - h.clientWidth;
  h.style.overflow = "hidden";
  b.style.overflow = "hidden";
  if (cubuk > 0) b.style.paddingRight = `${cubuk}px`;
}
function coz() {
  if (acikSayisi === 0 || --acikSayisi > 0) return;
  const h = document.documentElement, b = document.body;
  h.style.overflow = "";
  b.style.overflow = "";
  b.style.paddingRight = "";
}

/* globals.css'teki dialog kuralı katmansızdır; geniş kipte onu ezmek için önemli (!) yardımcılar kullanılır.
 * Mobilde tam ekran (köşesiz, 100dvh), masaüstünde ortada max-w-3xl. */
const GENIS_DIALOG = "m-0! h-dvh! max-h-dvh! w-full! max-w-full! rounded-none! border-0! md:m-auto! md:h-auto! md:max-h-[90dvh]! md:max-w-3xl! md:rounded-xl! md:border!";

/**
 * Mobilde alttan açılan, masaüstünde ortalanan sade yerel <dialog>.
 * genis: ayrıntı görünümü için mobilde tam ekran, masaüstünde geniş; başlıkta "Listeye dön" düğmesi.
 * ust: başlığın altında kaymayan alan (ör. sekmeler). alt: altta yapışkan eylem alanı.
 */
export function Pencere({ baslik, kapat, children, alt, genis, ust }: {
  baslik: string; kapat: () => void; children: ReactNode; alt?: ReactNode; genis?: boolean; ust?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    // Kapanınca odak açan öğeye döner: <dialog> DOM'dan kaldırıldıktan sonra kapandığı için tarayıcı bunu kendisi yapamaz
    const acan = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    if (!d.open) d.showModal();
    kilitle();
    return () => {
      d.close(); coz();
      if (acan?.isConnected && !document.querySelector("dialog[open]")) acan.focus({ preventScroll: true });
    };
  }, []);
  const kapatDugmesi = (
    <button type="button" className="dugme shrink-0 px-0 text-soluk hover:text-murekkep" onClick={kapat} aria-label="Kapat">
      <X size={22} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
  return (
    <dialog ref={ref} aria-label={baslik} className={genis ? GENIS_DIALOG : undefined}
      onCancel={(e) => { e.preventDefault(); kapat(); }}
      onClick={(e) => e.target === e.currentTarget && kapat()}>
      <div className={genis ? "flex h-dvh flex-col md:h-auto md:max-h-[88dvh]" : "flex max-h-[88dvh] flex-col"}>
        {genis ? (
          <div className="shrink-0 border-b border-cizgi pt-[env(safe-area-inset-top)]">
            <div className="flex items-center justify-between gap-2 py-1 pr-1 pl-1 md:pl-2">
              <button type="button" className="dugme px-3 text-[15px] font-medium text-cam" onClick={kapat}>
                <ArrowLeft size={18} aria-hidden="true" />Listeye dön
              </button>
              {kapatDugmesi}
            </div>
            <h2 className="px-4 pb-3 text-xl leading-snug font-bold md:px-5 md:text-2xl">{baslik}</h2>
            {ust}
          </div>
        ) : (
          <div className="shrink-0 border-b border-cizgi">
            <div className="flex items-center justify-between gap-3 py-1 pr-1 pl-5">
              <h2 className="min-w-0 text-lg font-semibold">{baslik}</h2>
              {kapatDugmesi}
            </div>
            {ust}
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:p-5">{children}</div>
        {alt && (
          <div className="sticky bottom-0 flex shrink-0 gap-3 border-t border-cizgi bg-yuzey p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{alt}</div>
        )}
      </div>
    </dialog>
  );
}
