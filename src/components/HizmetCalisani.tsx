"use client";
import { useEffect } from "react";
import { SITE } from "@/lib/site";

/** Çevrimdışı kullanım için /sw.js kaydı. Sayfa yüklendikten sonra yapılır; ilk açılışla ağ için yarışmaz. */
export function HizmetCalisani() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const kaydet = () => { t = setTimeout(() => { navigator.serviceWorker.register(`${SITE.base}/sw.js`).catch(() => { /* desteklenmiyor ya da engelli: site aynen çalışır */ }); }, 1500); };
    if (document.readyState === "complete") kaydet(); else window.addEventListener("load", kaydet, { once: true });
    return () => { clearTimeout(t); window.removeEventListener("load", kaydet); };
  }, []);
  return null;
}
