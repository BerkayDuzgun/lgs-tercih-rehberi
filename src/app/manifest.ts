import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

/** out/manifest.webmanifest. Görseller scripts dışı üretilir (README "Uygulama"). */
export default function manifest(): MetadataRoute.Manifest {
  const b = SITE.base;
  return {
    id: `${b}/`, name: "Lise Yolu – LGS lise tercih rehberi", short_name: "Lise Yolu",
    description: "LGS yüzdelik dilimine göre lise arama, puan hesaplama, 10'luk tercih listesi ve okul karşılaştırma.",
    lang: "tr", dir: "ltr", start_url: `${b}/?kaynak=pwa`, scope: `${b}/`, display: "standalone",
    background_color: "#FBF9F4", theme_color: "#1B5E4B", categories: ["education"],
    icons: [
      { src: `${b}/icon-192.png`, type: "image/png", sizes: "192x192", purpose: "any" },
      { src: `${b}/icon-512.png`, type: "image/png", sizes: "512x512", purpose: "any" },
      { src: `${b}/icon-maskable-512.png`, type: "image/png", sizes: "512x512", purpose: "maskable" },
    ],
    screenshots: [
      { src: `${b}/ekran/arama.png`, type: "image/png", sizes: "1080x1920", form_factor: "narrow", label: "Yüzdelik dilimine göre lise arama" },
      { src: `${b}/ekran/hesapla.png`, type: "image/png", sizes: "1080x1920", form_factor: "narrow", label: "Netten puan ve yüzdelik hesaplama" },
      { src: `${b}/ekran/tercihler.png`, type: "image/png", sizes: "1080x1920", form_factor: "narrow", label: "Tercih listesi taslağı" },
    ],
    shortcuts: [
      { name: "Puan hesapla", url: `${b}/hesapla/` },
      { name: "Tercihlerim", url: `${b}/tercihlerim/` },
    ],
  };
}
