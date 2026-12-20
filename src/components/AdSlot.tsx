"use client";
import { useEffect, useRef } from "react";
import { SITE } from "@/lib/site";
import { useOnay } from "@/lib/store";

declare global {
  interface Window { adsbygoogle?: unknown[] }
}

const BETIK_ID = "adsbygoogle-betik";

/** Yalnızca AdSense kimlikleri tanımlıysa ve kullanıcı çerezleri kabul ettiyse reklam gösterir */
export function AdSlot({ className }: { className?: string }) {
  const onay = useOnay();
  const etkin = Boolean(SITE.adClient && SITE.adSlot) && onay === "kabul";
  const itildi = useRef(false);

  useEffect(() => {
    if (!etkin || itildi.current) return;
    if (!document.getElementById(BETIK_ID)) {
      const s = document.createElement("script");
      s.id = BETIK_ID;
      s.async = true;
      s.crossOrigin = "anonymous";
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(SITE.adClient)}`;
      document.head.appendChild(s);
    }
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      itildi.current = true;
    } catch { /* reklam engelleyici vb.: sessizce geç */ }
  }, [etkin]);

  if (!etkin) return null;
  return (
    <aside aria-label="Reklam" className={`yazdirma ${className ?? ""}`}>
      <p className="mb-1 text-xs uppercase tracking-wide text-soluk">Reklam</p>
      <ins className="adsbygoogle" style={{ display: "block" }} data-ad-client={SITE.adClient} data-ad-slot={SITE.adSlot}
        data-ad-format="auto" data-full-width-responsive="true" />
    </aside>
  );
}
