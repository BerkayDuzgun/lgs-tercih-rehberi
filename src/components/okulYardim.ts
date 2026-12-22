"use client";
import { useEffect, useState, startTransition } from "react";
import { alanYaz } from "@/lib/alan";
import { TURLER, baslik, okullar, type OkulVerisi, type Program } from "@/lib/okul";

/** okullar.json'u bir kez yükler; id → Program haritası */
export function useOkulVerisi() {
  const [veri, setVeri] = useState<{ d: OkulVerisi; harita: Map<string, Program> } | null>(null);
  const [hata, setHata] = useState(false);
  const [deneme, setDeneme] = useState(0);
  useEffect(() => {
    let canli = true;
    setHata(false);
    // Geçiş olarak çizilir: 1966 programın ilk çizimi tek uzun görev olmasın, React araya girdi bırakabilsin (TBT)
    okullar().then((d) => canli && startTransition(() => setVeri({ d, harita: new Map(d.programlar.map((p) => [p.id, p])) })), () => canli && setHata(true));
    return () => { canli = false; };
  }, [deneme]);
  return { veri, hata, yeniden: () => setDeneme((x) => x + 1) };
}

export { alanYaz };

/** Okul türü + hazırlık/dil/alan bilgisini tek satırda verir */
export const okulAlt = (p: Program) =>
  [TURLER[p.tur].kisa, p.hazirlik ? "hazırlıklı" : null, p.dil, alanYaz(p.alan)].filter(Boolean).join(" · ");

/** Hazırlık sınıfı bilgisi e-Okul kaydından (hazırlık kontenjanı/puanı olan program); süre iddiası eklenmez */
export const hazirlikYaz = (p: Program) => (p.hazirlik ? "Var" : "Yok");

export const yer = (p: Program) => `${baslik(p.ilce)} / ${baslik(p.il)}`;

