"use client";
import { useEffect, useState } from "react";
import { yuzdeliktenPuan } from "@/lib/hesap";
import { TURLER, baslik, okullar, type OkulVerisi, type Program } from "@/lib/okul";

/** okullar.json'u bir kez yükler; id → Program haritası */
export function useOkulVerisi() {
  const [veri, setVeri] = useState<{ d: OkulVerisi; harita: Map<string, Program> } | null>(null);
  const [hata, setHata] = useState(false);
  const [deneme, setDeneme] = useState(0);
  useEffect(() => {
    let canli = true;
    setHata(false);
    okullar().then((d) => canli && setVeri({ d, harita: new Map(d.programlar.map((p) => [p.id, p])) }), () => canli && setHata(true));
    return () => { canli = false; };
  }, [deneme]);
  return { veri, hata, yeniden: () => setDeneme((x) => x + 1) };
}

/** e-Okul alan adı büyük harfle gelir; okunur hâle getirir, anlamsız "ALANI YOK"u atar */
export const alanYaz = (a: string | null) => (!a || a === "ALANI YOK" ? null : baslik(a.replace(/\s*\(SINAVLI\)$/, "")));

/** Okul türü + hazırlık/dil/alan bilgisini tek satırda verir */
export const okulAlt = (p: Program) =>
  [TURLER[p.tur].kisa, p.hazirlik ? "hazırlıklı" : null, p.dil, alanYaz(p.alan)].filter(Boolean).join(" · ");

export const yer = (p: Program) => `${baslik(p.ilce)} / ${baslik(p.il)}`;

/**
 * Yüzdelik dilime göre rehber aralık (resmî değildir): biraz iddialı (dilimin %70'i) ile
 * rahat (dilimin 1,5 katı + 0,5 puan) arasındaki taban yüzdelikleri. Puan karşılıkları 2026 eğrisinden.
 */
export function onerilenAralik(y: number) {
  const iddiali = Math.max(0.05, y * 0.7), rahat = Math.min(100, y * 1.5 + 0.5);
  return { iddiali, rahat, puanUst: yuzdeliktenPuan(iddiali), puanAlt: yuzdeliktenPuan(rahat) };
}
export const aralikta = (p: Program, a: ReturnType<typeof onerilenAralik>) =>
  p.taban != null && p.taban >= a.puanAlt && p.taban <= a.puanUst;
