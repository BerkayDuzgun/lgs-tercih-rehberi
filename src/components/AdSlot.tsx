"use client";
import { useEffect, useRef } from "react";
import { REKLAM, type ReklamYeri } from "@/lib/site";
import { useOnay } from "@/lib/store";

declare global {
  interface Window { adsbygoogle?: unknown[] }
}

const BETIK_ID = "adsbygoogle-betik";

/** Her yerin sabit yüksekliği: alan önceden ayrılır, reklam gelince düzen kaymaz (_ortak/REKLAM.md tablosu) */
const YERLER: Record<ReklamYeri, { min: string; boyut: string; kap: string }> = {
  liste: { min: "min-h-[250px] md:min-h-[280px]", boyut: "mobil 250 px · masaüstü 280 px", kap: "" },
  sonuc: { min: "min-h-[280px]", boyut: "280 px", kap: "mt-8 border-y border-cizgi py-4" },
  yan: { min: "min-h-[600px] w-[300px]", boyut: "300 × 600", kap: "mt-8 border-t border-cizgi pt-4" },
  icerik: { min: "min-h-[280px]", boyut: "280 px", kap: "my-10 border-y border-cizgi py-4" },
};

function betikYukle() {
  if (document.getElementById(BETIK_ID)) return;
  const s = document.createElement("script");
  s.id = BETIK_ID;
  s.async = true;
  s.crossOrigin = "anonymous";
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(REKLAM.istemci)}`;
  document.head.appendChild(s);
}

/**
 * Tek reklam yeri. Çizilmediği durumlar (DOM'da hiçbir şey kalmaz):
 * - kimlik yok ve önizleme kapalı,
 * - gerçek kipte kullanıcı çerezleri henüz kabul etmedi ya da reddetti.
 * Gerçek kipte betik, ilk slot ekrana yaklaşınca bir kez yüklenir; her slot için push bir kez çağrılır.
 * "liste" yeri sonuç ızgarasının içinde tam satır <li> olarak çizilir.
 */
export function AdSlot({ yer, className = "" }: { yer: ReklamYeri; className?: string }) {
  const onay = useOnay();
  const ref = useRef<HTMLElement>(null);
  const itildi = useRef(false);
  const slot = REKLAM.slot[yer];
  const gercek = !REKLAM.onizleme && Boolean(REKLAM.istemci && slot) && onay === "kabul";
  // Önizleme reddi de taklit eder: "Reddet" seçilince kutular kalkar
  const onizle = REKLAM.onizleme && onay !== "gerekli";

  useEffect(() => {
    const el = ref.current;
    if (!gercek || itildi.current || !el) return;
    const io = new IntersectionObserver((g) => {
      if (!g.some((x) => x.isIntersecting)) return;
      io.disconnect();
      betikYukle();
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        itildi.current = true;
      } catch { /* reklam engelleyici: sessizce geç */ }
    }, { rootMargin: "400px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [gercek]);

  if (!gercek && !onizle) return null;
  const y = YERLER[yer];
  const icerik = (
    <aside ref={ref} aria-label="Reklam" data-reklam={yer} className={`reklam yazdirma ${y.kap} ${className}`}>
      <p className="etiket mb-2">Reklam</p>
      {onizle ? (
        <div className={`flex items-center justify-center border-2 border-dashed border-cizgi-koyu bg-cizgi/40 px-3 text-center font-mono text-sm text-soluk ${y.min}`}>
          Reklam alanı · {yer} · {y.boyut}
        </div>
      ) : (
        <ins className={`adsbygoogle ${y.min}`} style={{ display: "block" }} data-ad-client={REKLAM.istemci} data-ad-slot={slot}
          data-ad-format={yer === "yan" ? "vertical" : "auto"} data-full-width-responsive={yer === "yan" ? "false" : "true"} />
      )}
    </aside>
  );
  // Izgarada tam satır; kartlardan en az 24 px uzak (py-6), zemin kart beyazından farklı
  return yer === "liste" ? <li className="bg-krem px-4 py-6 sm:col-span-2">{icerik}</li> : icerik;
}
