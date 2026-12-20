"use client";
import { X } from "lucide-react";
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

/** Mobilde alttan açılan, masaüstünde ortalanan sade yerel <dialog> */
export function Pencere({ baslik, kapat, children, alt }: { baslik: string; kapat: () => void; children: ReactNode; alt?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    kilitle();
    return () => { d.close(); coz(); };
  }, []);
  return (
    <dialog ref={ref} aria-label={baslik} onCancel={(e) => { e.preventDefault(); kapat(); }}
      onClick={(e) => e.target === e.currentTarget && kapat()}>
      <div className="flex max-h-[88dvh] flex-col">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-cizgi py-1 pr-1 pl-5">
          <h2 className="min-w-0 text-lg font-semibold">{baslik}</h2>
          <button type="button" className="dugme shrink-0 px-0 text-soluk hover:text-murekkep" onClick={kapat} aria-label="Kapat">
            <X size={22} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 md:p-5">{children}</div>
        {alt && (
          <div className="sticky bottom-0 flex shrink-0 gap-3 border-t border-cizgi bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{alt}</div>
        )}
      </div>
    </dialog>
  );
}
