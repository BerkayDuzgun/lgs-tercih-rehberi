"use client";
import { useEffect, useState } from "react";
import { useOnay, yaz } from "@/lib/store";

const AD = { kabul: "reklam çerezlerini kabul ettin", gerekli: "reklam çerezlerini reddettin", bekliyor: "henüz bir seçim yapmadın" } as const;

/** Çerez politikasında: şimdiki tercihi gösterir, bandı yeniden açar */
export function CerezTercihi() {
  const onay = useOnay();
  const [hazir, setHazir] = useState(false);
  useEffect(() => setHazir(true), []);
  return (
    <p data-testid="cerez-tercihi">
      Şu anki seçimin: <strong>{hazir ? AD[onay] : "…"}</strong>.{" "}
      <button type="button" className="dugme-sade mt-2 sm:mt-0" disabled={!hazir || onay === "bekliyor"} onClick={() => yaz("cerez", "bekliyor")}>
        Seçimimi değiştir
      </button>
    </p>
  );
}
