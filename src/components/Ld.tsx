import { SITE } from "@/lib/site";

/** JSON-LD yapılandırılmış veri */
export function Ld({ veri }: { veri: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...veri }).replace(/</g, "\\u003c") }} />;
}

/** [ad, yol] sırasıyla; son öğe bulunulan sayfadır */
export const kirinti = (yol: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: yol.map(([name, y], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE.url + y })),
});
