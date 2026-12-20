"use client";
import { useSyncExternalStore } from "react";

/** Tarayıcıda "lgs:" ön ekiyle saklanan kalıcı durum. Sunucuya hiçbir şey gönderilmez. */
const PREFIX = "lgs:";
const dinleyen = new Set<() => void>();
const bellek = new Map<string, { ham: string | null; deger: unknown }>();

function oku<T>(ad: string, bos: T): T {
  let ham: string | null = null;
  try { ham = localStorage.getItem(PREFIX + ad); } catch { return (bellek.get(ad)?.deger as T) ?? bos; }
  const b = bellek.get(ad);
  if (b && b.ham === ham) return b.deger as T;
  let deger = bos;
  try { if (ham !== null) deger = JSON.parse(ham) as T; } catch { /* bozuk kayıt: varsayılan */ }
  bellek.set(ad, { ham, deger });
  return deger;
}
export function yaz<T>(ad: string, deger: T) {
  const ham = JSON.stringify(deger);
  try { localStorage.setItem(PREFIX + ad, ham); } catch { /* gizli mod: yalnızca bellekte */ }
  bellek.set(ad, { ham, deger });
  dinleyen.forEach((f) => f());
}
function abone(f: () => void) {
  dinleyen.add(f);
  window.addEventListener("storage", f);
  return () => { dinleyen.delete(f); window.removeEventListener("storage", f); };
}
function kalici<T>(ad: string, bos: T) {
  return () => useSyncExternalStore(abone, () => oku(ad, bos), () => bos);
}

const BOS: string[] = [];
/** MEB 2026 yerleştirme raporu: merkezî sınavla öğrenci alan okullardan en fazla 10 tercih (yerel yerleştirmede ayrıca en fazla 5) */
export const TERCIH_SINIRI = 10;
export const KIYAS_SINIRI = 3;
/** Program id listesi (Program.id) */
export const useListe = kalici<string[]>("liste", BOS);
export const useKiyas = kalici<string[]>("kiyas", BOS);
/** Öğrencinin yüzdelik dilimi (ör. 3.45) veya null */
export const useYuzdelik = kalici<number | null>("yuzdelik", null);
/** İsteğe bağlı LGS puanı */
export const usePuan = kalici<number | null>("puan", null);
export const useIl = kalici<string | null>("il", null);
export const useOnay = kalici<"kabul" | "gerekli" | "bekliyor">("cerez", "bekliyor");

function degistir(ad: "liste" | "kiyas", id: string, sinir: number): boolean {
  const l = oku<string[]>(ad, BOS);
  if (l.includes(id)) { yaz(ad, l.filter((x) => x !== id)); return true; }
  if (l.length >= sinir) return false;
  yaz(ad, [...l, id]);
  return true;
}
export const listeDegistir = (id: string) => degistir("liste", id, TERCIH_SINIRI);
export const kiyasDegistir = (id: string) => degistir("kiyas", id, KIYAS_SINIRI);
export function tasi(i: number, j: number) {
  const l = [...oku<string[]>("liste", BOS)];
  if (j < 0 || j >= l.length || i === j) return;
  const [x] = l.splice(i, 1);
  l.splice(j, 0, x!);
  yaz("liste", l);
}
