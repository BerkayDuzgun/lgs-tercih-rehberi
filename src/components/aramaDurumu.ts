"use client";
import { useSyncExternalStore } from "react";

/** Mobil süzgeç alt sayfasının açıklığı (arama durumu src/lib/arama.ts'te, adres çubuğunda tutulur) */
let acik = false;
const dinleyen = new Set<() => void>();
export function filtreAc(a = true) { acik = a; dinleyen.forEach((f) => f()); }
const abone = (f: () => void) => { dinleyen.add(f); return () => { dinleyen.delete(f); }; };
export const useFiltreAcik = () => useSyncExternalStore(abone, () => acik, () => false);
