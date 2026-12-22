"use client";
import { useEffect, useRef, useState } from "react";
import { sayiYaz } from "@/lib/bicim";

const azalt = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Sayıyı eski değerden yenisine 200 ms'de sayarak geçirir; hareket azaltma açıksa doğrudan yazar */
export function Sayac({ n, className }: { n: number; className?: string }) {
  const [g, setG] = useState(n);
  const onceki = useRef(n);
  useEffect(() => {
    const bas = onceki.current;
    onceki.current = n;
    if (bas === n) return;
    if (azalt()) { setG(n); return; }
    let iz = 0;
    const t0 = performance.now();
    const adim = (t: number) => {
      const x = Math.min(1, (t - t0) / 200);
      setG(Math.round(bas + (n - bas) * (1 - (1 - x) ** 3)));
      if (x < 1) iz = requestAnimationFrame(adim);
    };
    iz = requestAnimationFrame(adim);
    return () => cancelAnimationFrame(iz);
  }, [n]);
  // Canlandırılan rakam ekran okuyucudan gizli; aria-live bölgesi yalnız son değeri bir kez duyurur
  return <span className={`sayi ${className ?? ""}`} data-deger={n}><span aria-hidden="true">{sayiYaz(g)}</span><span className="sr-only">{sayiYaz(n)}</span></span>;
}
