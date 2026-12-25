import { SayfaBandi } from "@/components/Kabuk";
import { okulKaynakNotu } from "@/lib/kaynakNotu";
import { TabloSuzgeci } from "@/components/TabloSuzgeci";
import { Ld, kirinti } from "@/components/Ld";
import { puanYaz, sayiYaz, tarihYaz } from "@/lib/bicim";
import { SITE, pageMeta } from "@/lib/site";
import { ILLER, VERI, ilYolu, VERI_ETIKETI } from "@/lib/yerVerisi";
import { VERI_YILI } from "@/lib/yil";
import { SayfaYolu } from "@/components/YerSayfasi";

const ACIKLAMA = "81 ilde merkezî sınavla öğrenci alan liselerin e-Okul'daki güncel LGS taban puanları, yaklaşık yüzdelik dilimleri ve boş kontenjanları.";
export const metadata = pageMeta(`İllere göre LGS taban puanları ${VERI_YILI} – Lise Yolu`, ACIKLAMA, "/il/");

const YOL: [string, string][] = [["Lise ara", "/"], ["İller", "/il/"]];

/** Harf dizini: her harfin ilk ili çapa alır */
const ILK = new Map<string, string>();
for (const il of ILLER) { const h = il.ad.charAt(0).toLocaleUpperCase("tr"); if (![...ILK.values()].includes(`harf-${h}`)) ILK.set(il.slug, `harf-${h}`); }
const HARFLER = [...ILK.values()].map((x) => x.slice(5));

export default function Sayfa() {
  return (
    <main>
      <Ld veri={kirinti(YOL)} />
      <Ld veri={{
        "@type": "Dataset", name: "İllere göre LGS taban puanları (e-Okul)", description: ACIKLAMA, url: `${SITE.url}/il/`, inLanguage: "tr",
        dateModified: VERI.okundu, temporalCoverage: String(VERI_YILI), isAccessibleForFree: true, isBasedOn: "https://e-okul.meb.gov.tr/OrtaOgretim/OKL/OOK06006.aspx", spatialCoverage: "Türkiye",
        creator: { "@type": "Organization", name: SITE.name, url: `${SITE.url}/` },
        distribution: { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${SITE.url}/data/okullar.json` },
      }} />
      <SayfaBandi genislik="max-w-4xl" etiket={VERI_ETIKETI} baslik={`İllere göre LGS taban puanları ${VERI_YILI}`} />
      <div className="mx-auto max-w-4xl px-4 pt-4 pb-10">
        <SayfaYolu yol={YOL} />
        <p className="mt-3 max-w-2xl">Türkiye genelinde {ILLER.length} ilde {sayiYaz(VERI.programlar.length)} sınavlı lise programı var. İlini seç; okulların e-Okul&apos;daki güncel tabanını, yaklaşık yüzdelik dilimini ve boş yerini gör.</p>
        <p className="mt-3 flex flex-wrap gap-2" data-testid="il-tur-baglanti">
          <a className="secim" href={`${SITE.base}/tur/`}>Okul türlerine göre</a>
          <a className="secim" href={`${SITE.base}/en-yuksek-taban-puanli-liseler/`}>En yüksek tabanlı 100 lise</a>
        </p>
        <TabloSuzgeci hedef="iller" etiket="İl ara" ornek="ör. Eskişehir" />
        <nav aria-label="Harf dizini" className="mt-2">
          <ul className="flex flex-wrap gap-1">
            {HARFLER.map((h) => <li key={h}><a className="inline-flex size-11 items-center justify-center rounded-md border border-cizgi font-medium text-cam hover:border-cam" href={`#harf-${h}`}>{h}</a></li>)}
          </ul>
        </nav>
        <div className="yer-kaydir"><table className="yer-tablo mt-6" data-testid="iller">
          <thead><tr><th scope="col">İl</th><th scope="col">Program</th><th scope="col">En yüksek</th><th scope="col">En düşük</th></tr></thead>
          <tbody>{ILLER.map((il) => {
            const d = il.programlar.filter((p) => p.taban != null);
            return <tr key={il.slug} data-ad={il.ad} id={ILK.get(il.slug)} className="scroll-mt-4"><th scope="row"><a href={SITE.base + ilYolu(il)}>{il.ad}</a></th><td>{il.programlar.length}</td><td>{puanYaz(d[0]?.taban)}</td><td>{puanYaz(d.at(-1)?.taban)}</td></tr>;
          })}</tbody>
        </table></div>
        <p className="mt-3 max-w-[75ch] text-sm text-soluk">{okulKaynakNotu(VERI.kaynak, VERI.okundu)} Taban, e-Okul&apos;daki güncel emsal puandır ve nakillerle değişir.</p>
      </div>
    </main>
  );
}
