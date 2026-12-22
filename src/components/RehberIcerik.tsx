import Link from "next/link";
import { SayfaBandi } from "./Kabuk";
import { Ld, kirinti } from "./Ld";
import { Baglantilar, SayfaYolu } from "./YerSayfasi";
import { tarihYaz } from "@/lib/bicim";
import { slugla } from "@/lib/okulSlug";
import { SITE } from "@/lib/site";
import { REHBER, REHBER_TARIHI, rehberYolu, type Parca, type RehberSayfasi } from "@/lib/rehber";

function Metin({ p }: { p: Parca[] }) {
  return <>{p.map((x, i) => (typeof x === "string" ? x : <Link key={i} prefetch={false} href={x[1]} className="text-cam underline underline-offset-4">{x[0]}</Link>))}</>;
}

/** Kılavuzda geçen resmî adresler */
const RESMI: [string, string][] = [["meb.gov.tr", "https://www.meb.gov.tr"], ["e-Okul", "https://eokul.meb.gov.tr"], ["ÖDSGM (e-İtiraz)", "https://odsgm.meb.gov.tr"]];

/** Tek rehber konusu: her bölümün altında kaynağı */
export function RehberIcerik({ s }: { s: RehberSayfasi }) {
  const yol: [string, string][] = [["Lise ara", "/"], ["Rehber", "/rehber/"], [s.baslik, rehberYolu(s)]];
  const diger = REHBER.filter((x) => x !== s);
  return (
    <main>
      <Ld veri={kirinti(yol)} />
      <SayfaBandi etiket="Rehber · resmî belgelere göre" baslik={s.baslik} />
      <div className="mx-auto max-w-2xl px-4 pt-4 pb-10">
        <div className="print:hidden"><SayfaYolu yol={yol} /></div>
        <p className="mt-3 text-lg" data-testid="rehber-ozet">{s.ozet}</p>
        {s.bolumler.map((b) => (
          <section key={b.baslik} id={slugla(b.baslik)} className="mt-8 scroll-mt-4">
            <h2 className="text-xl font-semibold">{b.baslik}</h2>
            {b.metin.map((m, i) => <p key={i} className="mt-2"><Metin p={m} /></p>)}
            {b.liste && <ul className="mt-2 list-disc space-y-1.5 pl-5">{b.liste.map((m, i) => <li key={i}><Metin p={m} /></li>)}</ul>}
            <p className="mt-2 text-sm text-soluk" data-testid="rehber-kaynak">Kaynak: {b.kaynak}</p>
          </section>
        ))}
        <p className="mt-8 text-sm text-soluk">
          Son gözden geçirme: {tarihYaz(REHBER_TARIHI)}. Kurallar her yıl yeniden ilan edilir; kendi tercih yılında MEB&apos;in o yıl yayımladığı kılavuzu esas al.
        </p>
        {/* Resmî adresler: kılavuzun kendisinin verdiği adresler (md. 1, s. 3; md. 14, s. 17) */}
        <p className="mt-2 text-sm text-soluk" data-testid="resmi-adresler">Resmî adresler: kılavuz ve sonuçlar{" "}
          {RESMI.map(([ad, url], i) => <span key={url}>{i > 0 && " · "}<a href={url} target="_blank" rel="noopener noreferrer" className="text-cam underline underline-offset-4">{ad}</a></span>)}
        </p>
        <p className="mt-2 hidden text-sm print:block">Bu sayfa: {SITE.url}{rehberYolu(s)}</p>
        <div className="print:hidden">
          <Baglantilar baslik="İşine yarayabilir" liste={s.ilgili} />
          <Baglantilar baslik="Diğer rehber konuları" liste={diger.map((x): [string, string] => [x.baslik, rehberYolu(x)])} />
        </div>
      </div>
    </main>
  );
}
