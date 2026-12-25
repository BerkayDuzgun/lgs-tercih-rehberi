import { Ld } from "@/components/Ld";
import { JsGerekli } from "@/components/JsGerekli";
import { OkulArama } from "@/components/OkulArama";
import { Baglantilar } from "@/components/YerSayfasi";
import { SITE, pageMeta } from "@/lib/site";
import { ILLER, VERI, ilYolu } from "@/lib/yerVerisi";

export const metadata = pageMeta(
  "LGS taban puanları ve yüzdeliğe göre liseler – Lise Yolu",
  "Yüzdelik dilimini gir, sınavla öğrenci alan liseleri il, tür ve dile göre süz. e-Okul'daki güncel taban puanlar, tercih listesi ve karşılaştırma.",
  "/",
);

/** Araç, marka bandının hemen altında tam genişlikte başlar; h1 araç panelindedir */
export default function Sayfa() {
  const buyuk = [...ILLER].sort((a, b) => b.programlar.length - a.programlar.length).slice(0, 12);
  return (
    <main>
      <Ld veri={{ "@graph": [
        { "@type": "WebSite", "@id": `${SITE.url}/#site`, name: SITE.name, url: `${SITE.url}/`, inLanguage: "tr", publisher: { "@id": `${SITE.url}/#kurum` },
          potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${SITE.url}/?q={search_term_string}` }, "query-input": "required name=search_term_string" } },
        { "@type": "Organization", "@id": `${SITE.url}/#kurum`, name: SITE.name, url: `${SITE.url}/`, logo: `${SITE.url}/icon-512.png` },
      ] }} />
      <div className="mx-auto max-w-6xl px-4"><JsGerekli arac="Lise arama aracı" /></div>
      <OkulArama okundu={VERI.okundu} />
      <div className="yazdirma mx-auto max-w-6xl px-4">
        <Baglantilar baslik="İllere göre LGS taban puanları" liste={[...buyuk.map((x): [string, string] => [x.ad, ilYolu(x)]), ["Bütün iller", "/il/"]]} />
      </div>
    </main>
  );
}
