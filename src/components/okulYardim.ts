"use client";
import { useEffect, useState, startTransition } from "react";
import { alanYaz } from "@/lib/alan";
import { sayiYaz } from "@/lib/bicim";
import { TURLER, baslik, okullar, type OkulVerisi, type Program } from "@/lib/okul";

/** okullar.json'u bir kez yükler; id → Program haritası */
/** @param istendi false iken veri indirilmez (boş karşılaştırma gibi; ilk yükleme hafif kalsın). Varsayılan: hemen indir. */
export function useOkulVerisi(istendi = true) {
  const [veri, setVeri] = useState<{ d: OkulVerisi; harita: Map<string, Program> } | null>(null);
  const [hata, setHata] = useState(false);
  const [deneme, setDeneme] = useState(0);
  useEffect(() => {
    if (!istendi) return;
    let canli = true;
    setHata(false);
    // Geçiş olarak çizilir: 1966 programın ilk çizimi tek uzun görev olmasın, React araya girdi bırakabilsin (TBT)
    okullar().then((d) => canli && startTransition(() => setVeri({ d, harita: new Map(d.programlar.map((p) => [p.id, p])) })), () => canli && setHata(true));
    return () => { canli = false; };
  }, [deneme, istendi]);
  return { veri, hata, yeniden: () => setDeneme((x) => x + 1) };
}

export { alanYaz };

/** Okul türü + hazırlık/dil/alan bilgisini tek satırda verir */
export const okulAlt = (p: Program) =>
  [TURLER[p.tur].kisa, p.hazirlik ? "hazırlıklı" : null, p.dil, alanYaz(p.alan)].filter(Boolean).join(" · ");

/** Hazırlık sınıfı bilgisi e-Okul kaydından (hazırlık kontenjanı/puanı olan program); süre iddiası eklenmez */
export const hazirlikYaz = (p: Program) => (p.hazirlik ? "Var" : "Yok");

export const yer = (p: Program) => `${baslik(p.ilce)} / ${baslik(p.il)}`;

/** Güncel boş kontenjan; 0 "okul doldu" diye okunmasın: "şu an boş yer yok" (toplam kontenjan değil) */
export const BOS_YOK = "şu an boş yer yok";
export const bosYerYaz = (n: number | null | undefined) => (n === 0 ? `0 (${BOS_YOK})` : sayiYaz(n));
