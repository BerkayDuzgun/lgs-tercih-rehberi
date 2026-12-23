"use client";
import { useSyncExternalStore } from "react";

/** Tarayıcıda "lgs:" ön ekiyle saklanan kalıcı durum. Sunucuya hiçbir şey gönderilmez. */
const PREFIX = "lgs:";
const dinleyen = new Set<() => void>();
const bellek = new Map<string, { ham: string | null; deger: unknown }>();
/** Okunamayan kayıtlar: arayüz kısa bir açıklama gösterir; ilk yazışta silinir */
const bozuk = new Set<string>();

/** Eski sürümden kalan ya da elle bozulmuş kayıtlar varsayılana döner: sayfa çökmez */
const sayiMi = (x: unknown, alt: number, ust: number) => typeof x === "number" && Number.isFinite(x) && x >= alt && x <= ust;
const kimlikler = (x: unknown) => Array.isArray(x) && x.every((y) => typeof y === "string" && y.length < 40);
const GECERLI: Record<string, (x: unknown) => boolean> = {
  liste: kimlikler, kiyas: kimlikler,
  yuzdelik: (x) => x === null || sayiMi(x, 0.0001, 100),
  puan: (x) => x === null || sayiMi(x, 100, 500),
  cerez: (x) => x === "kabul" || x === "gerekli" || x === "bekliyor",
  gorunum: (x) => x === "kart" || x === "tablo",
  denemeler: (x) => Array.isArray(x) && x.every((d) => !!d && typeof d === "object" && typeof d.id === "string" && typeof d.ad === "string"
    && typeof d.tarih === "string" && typeof d.kod === "string" && sayiMi(d.puan, 0, 1000) && (d.muaf === undefined || typeof d.muaf === "string")),
};

function oku<T>(ad: string, bos: T): T {
  let ham: string | null = null;
  try { ham = localStorage.getItem(PREFIX + ad); } catch { return (bellek.get(ad)?.deger as T) ?? bos; }
  const b = bellek.get(ad);
  if (b && b.ham === ham) return b.deger as T;
  let deger = bos;
  bozuk.delete(ad);
  try {
    if (ham !== null) { const x: unknown = JSON.parse(ham); if (GECERLI[ad]?.(x) ?? true) deger = x as T; else bozuk.add(ad); }
  } catch { bozuk.add(ad); }
  bellek.set(ad, { ham, deger });
  return deger;
}
export function yaz<T>(ad: string, deger: T) {
  const ham = JSON.stringify(deger);
  try { localStorage.setItem(PREFIX + ad, ham); } catch { /* gizli mod: yalnızca bellekte */ }
  bellek.set(ad, { ham, deger });
  bozuk.delete(ad);
  dinleyen.forEach((f) => f());
}
function abone(f: () => void) {
  dinleyen.add(f);
  window.addEventListener("storage", f);
  return () => { dinleyen.delete(f); window.removeEventListener("storage", f); };
}
/** Kayıt bozuk ya da eski biçimdeyse true (sunucuda hep false) */
export const useBozukKayit = (ad: string) => useSyncExternalStore(abone, () => { oku(ad, null); return bozuk.has(ad); }, () => false);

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
/** Arama sonuçlarının görünümü: kullanıcı bir kez seçince hatırlanır; seçmediyse null (varsayılan Kart) */
export const useGorunum = kalici<"kart" | "tablo" | null>("gorunum", null);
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

/** Deneme takibi: yalnızca bu cihazda saklanır. kod = hesap.ts cevapKodla() çıktısı; puan kayıt anındaki yaklaşık puan */
export type Deneme = { id: string; ad: string; tarih: string; kod: string; muaf?: string; puan: number };
export const DENEME_SINIRI = 40;
const BOS_DENEME: Deneme[] = [];
export const useDenemeler = kalici<Deneme[]>("denemeler", BOS_DENEME);
export function denemeEkle(d: Omit<Deneme, "id">): boolean {
  const l = oku<Deneme[]>("denemeler", BOS_DENEME);
  if (l.length >= DENEME_SINIRI) return false;
  yaz("denemeler", [...l, { ...d, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }].sort((a, b) => a.tarih.localeCompare(b.tarih)));
  return true;
}
export const denemeSil = (id: string) => yaz("denemeler", oku<Deneme[]>("denemeler", BOS_DENEME).filter((d) => d.id !== id));
