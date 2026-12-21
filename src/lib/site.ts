import type { Metadata } from "next";

export const SITE = {
  name: "Lise Yolu",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  base: process.env.NEXT_PUBLIC_BASE_PATH || "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
};

/** Reklam yerleri (_ortak/REKLAM.md). Kimlikler yalnızca ortam değişkeninden gelir; koda yazılmaz.
 *  NEXT_PUBLIC_* adları Next derlemede yerine koyabilsin diye tek tek, açıkça yazılır. */
export type ReklamYeri = "liste" | "sonuc" | "yan" | "icerik";
const GENEL_SLOT = process.env.NEXT_PUBLIC_ADSENSE_SLOT || process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID || "";
export const REKLAM = {
  /** ca-pub-…; eski ad (_ID) de kabul edilir */
  istemci: process.env.NEXT_PUBLIC_ADSENSE_CLIENT || process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "",
  slot: {
    liste: process.env.NEXT_PUBLIC_ADSENSE_SLOT_LISTE || GENEL_SLOT,
    sonuc: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SONUC || GENEL_SLOT,
    yan: process.env.NEXT_PUBLIC_ADSENSE_SLOT_YAN || GENEL_SLOT,
    icerik: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ICERIK || GENEL_SLOT,
  } satisfies Record<ReklamYeri, string>,
  /** Kimliksiz önizleme: kesikli “Reklam alanı” kutuları çizer, betik yüklemez */
  onizleme: process.env.NEXT_PUBLIC_REKLAM_ONIZLEME === "1",
};
/** Sitede reklam gösterilebilir mi (gerçek kimlik ya da önizleme). Çerez bandı ve yasal metinler buna göre değişir. */
export const REKLAM_ACIK = Boolean(REKLAM.istemci) || REKLAM.onizleme;

/** Metin ve araç sayfalarının son içerik değişikliği (site haritası lastmod); içerik değişince güncelleyin */
export const ICERIK_TARIHI = "2026-12-21";
/** Site haritasına girecek sabit sayfalar; il ve ilçe sayfaları src/lib/yerVerisi.ts'ten eklenir (/okullar/ artık ana sayfaya yönlenir, haritada yok); yeni sayfa eklerken buraya da ekleyin */
export const PAGES = ["/", "/hesapla/", "/tercihlerim/", "/karsilastir/", "/sss/", "/hakkinda/", "/iletisim/",
  "/gizlilik-politikasi/", "/cerez-politikasi/", "/kullanim-kosullari/"];

// Kimlik ortadaki 630×630 karede: WhatsApp küçük önizlemesi görselin ortasını kare kırpar.
// Görsel değişirse dosya adını değiştir (og-v3.png…): paylaşım önbellekleri eski adı uzun süre tutar.
const OG = { url: `${SITE.url}/og-v2.png`, width: 1200, height: 630, type: "image/png", alt: "Lise Yolu: LGS taban puanları ve tercih rehberi" };
export function pageMeta(title: string, description: string, path: string): Metadata {
  const url = SITE.url + path;
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE.name, locale: "tr_TR", type: "website", images: [OG] },
    twitter: { card: "summary_large_image", title, description, images: [{ url: OG.url, alt: OG.alt }] },
  };
}
