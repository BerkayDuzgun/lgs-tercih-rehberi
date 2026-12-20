"use client";
import { useSyncExternalStore } from "react";
import type { OkulTuru } from "@/lib/okul";

/**
 * Lise arama ekranının oturumluk durumu (sayfa yenilenince sıfırlanır; il seçimi store.ts useIl'de kalıcıdır).
 * Kabuk'taki mobil "Filtrele" düğmesi ve rozeti de buradan beslenir.
 */
export type Hazirlik = "hepsi" | "var" | "yok";
export type Siralama = "taban-azalan" | "taban-artan" | "kontenjan" | "ad";
export interface AramaDurumu {
  q: string;
  ilceler: string[];
  turler: OkulTuru[];
  diller: string[];
  hazirlik: Hazirlik;
  /** Yalnızca yüzdelik dilime göre önerilen aralıktaki okullar */
  aralik: boolean;
  sirala: Siralama;
  /** Mobil filtre alt sayfası açık mı */
  filtreAcik: boolean;
}

export const ILK: AramaDurumu = { q: "", ilceler: [], turler: [], diller: [], hazirlik: "hepsi", aralik: false, sirala: "taban-azalan", filtreAcik: false };
let durum = ILK;
const dinleyen = new Set<() => void>();

export function aramaGuncelle(d: Partial<AramaDurumu>) {
  durum = { ...durum, ...d };
  dinleyen.forEach((f) => f());
}
/** Filtreleri sıfırlar; arama metnini, sıralamayı ve alt sayfanın açıklığını korur */
export const filtreleriTemizle = () =>
  aramaGuncelle({ ilceler: [], turler: [], diller: [], hazirlik: "hepsi", aralik: false });
export const filtreAc = (acik = true) => aramaGuncelle({ filtreAcik: acik });

const abone = (f: () => void) => { dinleyen.add(f); return () => { dinleyen.delete(f); }; };
export const useArama = () => useSyncExternalStore(abone, () => durum, () => ILK);

/** Etkin filtre sayısı (rozet için): ilçe, tür, dil, hazırlık ve aralık */
export const filtreSayisi = (d: AramaDurumu) =>
  d.ilceler.length + d.turler.length + d.diller.length + (d.hazirlik !== "hepsi" ? 1 : 0) + (d.aralik ? 1 : 0);
export const useFiltreSayisi = () => filtreSayisi(useArama());
