import { SayfaBandi } from "@/components/Kabuk";
import { Ld, kirinti } from "@/components/Ld";
import { SayfaYolu } from "@/components/YerSayfasi";
import { KaynakNotu } from "@/components/TurSayfasi";
import { puanYaz, sayiYaz } from "@/lib/bicim";
import { SITE, pageMeta } from "@/lib/site";
import { EN_YUKSEK_YOLU, IL_TUR_ESIGI, IL_TUR_ILCE_PAY, IL_TUR_OKUL_ESIGI, IL_TUR_PAY, IL_TUR_TABAN_ESIGI, TUR_GRUPLARI, cumleBasi, ilTurYolu, turYolu } from "@/lib/turVerisi";
import { VERI, VERI_ETIKETI } from "@/lib/yerVerisi";
import { VERI_YILI } from "@/lib/yil";

export const metadata = pageMeta(`Okul türlerine göre LGS taban puanları ${VERI_YILI} – Lise Yolu`,
  "Fen, sosyal bilimler, Anadolu, Anadolu imam hatip ve mesleki ve teknik Anadolu liselerinin e-Okul'daki güncel LGS taban puanları; türe ve ile göre.", "/tur/");

const yol: [string, string][] = [["Lise ara", "/"], ["Okul türleri", "/tur/"]];

export default function Sayfa() {
  return (
    <main>
      <Ld veri={kirinti(yol)} />
      <SayfaBandi genislik="max-w-4xl" etiket={VERI_ETIKETI} baslik={`Okul türlerine göre LGS taban puanları ${VERI_YILI}`} />
      <div className="mx-auto max-w-4xl px-4 pt-4 pb-10">
        <SayfaYolu yol={yol} />
        <p className="mt-3 max-w-2xl" data-testid="tur-hub-ozet">
          Merkezî sınavla (LGS) öğrenci alan {sayiYaz(VERI.programlar.length)} program {TUR_GRUPLARI.length} okul türüne ayrılıyor. Türünü seç; okulların e-Okul&apos;daki güncel tabanını, yaklaşık yüzdelik dilimini ve boş yerini gör.
        </p>
        <div className="yer-kaydir"><table className="yer-tablo mt-6" data-testid="turler">
          <thead><tr><th scope="col">Tür</th><th scope="col">Okul</th><th scope="col">Program</th><th scope="col">En yüksek</th><th scope="col">En düşük</th></tr></thead>
          <tbody>{TUR_GRUPLARI.map((g) => {
            const d = g.programlar.filter((p) => p.taban != null);
            return <tr key={g.slug}><th scope="row"><a href={SITE.base + turYolu(g)}>{cumleBasi(g.cogul)}</a></th><td>{sayiYaz(new Set(g.programlar.map((p) => p.kod)).size)}</td><td>{sayiYaz(g.programlar.length)}</td><td>{puanYaz(d[0]?.taban)}</td><td>{puanYaz(d.at(-1)?.taban)}</td></tr>;
          })}</tbody>
        </table></div>
        <KaynakNotu />
        <p className="mt-6"><a className="secim" href={SITE.base + EN_YUKSEK_YOLU}>En yüksek tabanlı 100 lise</a></p>
        {TUR_GRUPLARI.map((g) => {
          const l = g.iller.filter((x) => x.sayfa);
          return l.length > 0 && (
            <section key={g.slug} className="mt-10">
              <h2 className="text-xl font-semibold">İllere göre {g.cogul}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {l.map((x) => <li key={x.il.slug}><a className="secim" href={SITE.base + ilTurYolu(g, x.il)}>{x.il.ad}</a></li>)}
              </ul>
            </section>
          );
        })}
        <p className="mt-6 text-sm text-soluk" data-testid="olcut">İl listesinde, bu türden en az {IL_TUR_OKUL_ESIGI} okulda en az {IL_TUR_ESIGI} programı olan, bunların en az {IL_TUR_TABAN_ESIGI} tanesinde taban oluşmuş, tür ilin programlarının %{IL_TUR_PAY * 100}&apos;inden fazlasını oluşturmayan ve bu programların %{IL_TUR_ILCE_PAY * 100}&apos;inden fazlası tek bir ilçede toplanmayan iller var (öyle olsaydı il ya da ilçe sayfası aynı listeyi gösterirdi). Diğer iller için <a className="text-cam underline underline-offset-4" href={`${SITE.base}/il/`}>il sayfalarına</a> bak.</p>
      </div>
    </main>
  );
}
