"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useOnay, yaz } from "@/lib/store";

/** Çerez bildirimi: tercih verilene kadar mobilde alt çubuğun üstünde, masaüstünde en altta durur */
export function CerezBandi() {
  const onay = useOnay();
  const [hazir, setHazir] = useState(false);
  useEffect(() => setHazir(true), []);
  if (!hazir || onay !== "bekliyor") return null;

  return (
    <div role="region" aria-label="Çerez bildirimi"
      className="yazdirma giris-anim fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-40 border-t border-cizgi-koyu bg-yuzey md:bottom-0">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:gap-6 md:py-4">
        <p className="min-w-0 flex-1 text-[15px] leading-snug text-murekkep">
          Tercih listen ve ayarların yalnızca bu cihazda saklanır. Reklam gösterildiğinde Google çerez kullanabilir.{" "}
          <Link href="/cerez-politikasi/" className="font-medium text-cam underline decoration-cizgi-koyu underline-offset-4 hover:decoration-cam">Çerez politikası</Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button type="button" className="dugme-ana flex-1 md:flex-none" onClick={() => yaz("cerez", "kabul")}>Kabul et</button>
          <button type="button" className="dugme-sade flex-1 md:flex-none" onClick={() => yaz("cerez", "gerekli")}>Yalnızca gerekli</button>
        </div>
      </div>
    </div>
  );
}
