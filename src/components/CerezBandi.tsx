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
      className="yazdirma fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 px-3 pb-2 md:bottom-0 md:pb-4">
      <div className="mx-auto flex max-w-3xl flex-col gap-3 rounded-2xl border border-cizgi bg-white p-4 shadow-lg md:flex-row md:items-center md:gap-4">
        <p className="min-w-0 flex-1 text-[15px] leading-snug text-murekkep">
          Tercih listen ve ayarların yalnızca bu cihazda saklanır. Reklam gösterildiğinde Google çerez kullanabilir.{" "}
          <Link href="/cerez-politikasi/" className="font-medium text-teal-koyu underline underline-offset-4">Çerez politikası</Link>
        </p>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button type="button" className="dugme-ana flex-1 md:flex-none" onClick={() => yaz("cerez", "kabul")}>Kabul et</button>
          <button type="button" className="dugme-sade flex-1 md:flex-none" onClick={() => yaz("cerez", "gerekli")}>Yalnızca gerekli</button>
        </div>
      </div>
    </div>
  );
}
