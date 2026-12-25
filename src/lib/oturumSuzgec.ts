import { ARAMA_ILK, ARAMA_URL, type Arama } from "./arama";

/**
 * Arama süzgeçleri oturum içinde korunur: ana sayfaya adressiz dönünce (menü, logo) son süzgeçler geri gelir.
 * sessionStorage'da "lgs:arama" anahtarında sorgu dizgisi olarak durur; sekme kapanınca silinir.
 * Açık ayrıntı (ayrinti) saklanmaz: geri gelişte pencere kendiliğinden açılmasın.
 */
export const OTURUM_ANAHTARI = "lgs:arama";

/** Durum → sorgu dizgisi (ARAMA_URL.yaz ile; dizi değerleri tekrarlı parametre) */
export function suzgecDizgisi(d: Arama): string {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(ARAMA_URL.yaz({ ...d, ayrinti: null }))) {
    if (Array.isArray(v)) { if (v.length === 1) u.append(k, v[0]!); else for (const x of v) u.append(k, x); }
    else if (v) u.append(k, v);
  }
  return u.toString();
}

/** Sorgu dizgisi → durum (ARAMA_URL.oku ile doğrulanır: bozuk değerler varsayılana döner) */
export const suzgecOku = (s: string): Arama => ARAMA_URL.oku(new URLSearchParams(s), ARAMA_ILK);

/** Adreste arama parametresi var mı (varsa adres önceliklidir, oturum kaydı kullanılmaz) */
export const adresteSuzgecVar = (search: string) =>
  [...new URLSearchParams(search).keys()].some((k) => k in ARAMA_URL.yaz(ARAMA_ILK));

export function oturumOku(): string | null {
  try { return sessionStorage.getItem(OTURUM_ANAHTARI); } catch { return null; }
}
export function oturumYaz(d: Arama) {
  try {
    const s = suzgecDizgisi(d);
    if (s) sessionStorage.setItem(OTURUM_ANAHTARI, s); else sessionStorage.removeItem(OTURUM_ANAHTARI);
  } catch { /* gizli mod: saklanmaz */ }
}
