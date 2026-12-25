import type { MetadataRoute } from "next";
import { ICERIK_TARIHI, PAGES, SITE } from "@/lib/site";
import { REHBER_SAYFALARI, REHBER_TARIHI } from "@/lib/rehber";
import { OKUL_SAYFALARI, VERI, YER_SAYFALARI } from "@/lib/yerVerisi";
import { TUR_SAYFALARI } from "@/lib/turVerisi";
import { TAKVIM } from "@/lib/takvim";

export const dynamic = "force-static";

/** lastmod: veri sayfalarında verinin okunduğu gün, metin sayfalarında içeriğin son değiştiği gün */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map((p) => ({ url: SITE.url + p, lastModified: ICERIK_TARIHI })),
    ...REHBER_SAYFALARI.map((p) => ({ url: SITE.url + p, lastModified: REHBER_TARIHI })),
    { url: `${SITE.url}/takvim/`, lastModified: TAKVIM.kaynak.indirildi },
    ...[...YER_SAYFALARI, ...TUR_SAYFALARI, ...OKUL_SAYFALARI].map((p) => ({ url: SITE.url + p, lastModified: VERI.okundu })),
  ];
}
