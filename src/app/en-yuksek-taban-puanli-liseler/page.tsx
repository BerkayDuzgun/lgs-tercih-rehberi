import { SayfaBandi } from "@/components/Kabuk";
import { Ld, kirinti } from "@/components/Ld";
import { Baglantilar, SayfaYolu } from "@/components/YerSayfasi";
import { KaynakNotu } from "@/components/TurSayfasi";
import { AdSlot } from "@/components/AdSlot";
import { puanYaz, sayiYaz, yuzdeYaz } from "@/lib/bicim";
import { yuzdelik } from "@/lib/hesap";
import { TURLER, type OkulTuru } from "@/lib/okul";
import { okulYolu } from "@/lib/okulSlug";
import { SITE, pageMeta } from "@/lib/site";
import { EN_YUKSEK, EN_YUKSEK_N, EN_YUKSEK_YOLU, TUR_GRUPLARI, cumleBasi, turYolu } from "@/lib/turVerisi";
import { VERI_ETIKETI, ilYolu } from "@/lib/yerVerisi";
import { VERI_YILI } from "@/lib/yil";

const l = EN_YUKSEK, ust = l[0]!.okul, alt = l.at(-1)!.okul;
/** Türe ve ile göre dağılım: sayfadaki listeden sayılır */
const say = <K,>(f: (o: (typeof l)[number]) => K) => { const m = new Map<K, number>(); for (const x of l) m.set(f(x), (m.get(f(x)) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
const turDag = say((x) => x.okul.programlar[0]!.tur as OkulTuru), ilDag = say((x) => x.okul.il);

export const metadata = pageMeta(`En yüksek taban puanlı ${EN_YUKSEK_N} lise – LGS ${VERI_YILI} – Lise Yolu`,
  `e-Okul'daki güncel LGS taban puanı en yüksek ${sayiYaz(l.length)} lise: tabanlar ${puanYaz(alt.taban)}–${puanYaz(ust.taban)}. ${turDag[0]![1]} tanesi ${TURLER[turDag[0]![0]].ad.toLocaleLowerCase("tr")}, ${ilDag[0]![1]} tanesi ${ilDag[0]![0].ad} ilinde.`, EN_YUKSEK_YOLU);

const yol: [string, string][] = [["Lise ara", "/"], ["Okul türleri", "/tur/"], [`En yüksek tabanlı ${EN_YUKSEK_N} lise`, EN_YUKSEK_YOLU]];

export default function Sayfa() {
  return (
    <main>
      <Ld veri={kirinti(yol)} />
      <SayfaBandi genislik="max-w-4xl" etiket={VERI_ETIKETI} baslik={`En yüksek taban puanlı ${EN_YUKSEK_N} lise (LGS ${VERI_YILI})`} />
      <div className="mx-auto max-w-4xl px-4 pt-4 pb-10">
        <SayfaYolu yol={yol} />
        <p className="mt-3 max-w-2xl" data-testid="en-yuksek-olcut">
          <b>Sıralama ölçütü:</b> her okulun merkezî sınavla öğrenci alan programları içinde e-Okul&apos;daki güncel tabanı (emsal puan) en yüksek olanı; yüksekten düşüğe. Tabanı oluşmamış okullar sayılmaz, eşit tabanlı okullar aynı sırayı alır. Bu bir kalite ya da başarı sıralaması değildir; tabanlar nakillerle değişir.
        </p>
        <p className="mt-3 max-w-2xl" data-testid="en-yuksek-ozet">
          Listede {sayiYaz(l.length)} okul var; tabanlar {puanYaz(alt.taban)} ile {puanYaz(ust.taban)} arasında (yaklaşık {yuzdeYaz(yuzdelik(alt.taban!))} ile {yuzdeYaz(yuzdelik(ust.taban!))} dilim).{" "}
          Türlere göre: {turDag.map(([t, n]) => `${n} ${TURLER[t].ad}`).join(", ")}.{" "}
          En çok okul: {ilDag.slice(0, 3).map(([il, n]) => `${il.ad} ${n}`).join(", ")}.
        </p>
        <div className="yer-kaydir"><table className="yer-tablo mt-6" data-testid="en-yuksek">
          <thead><tr><th scope="col">Sıra</th><th scope="col">Okul</th><th scope="col">Taban</th><th scope="col">≈ Dilim</th></tr></thead>
          <tbody>{l.map(({ okul: o, sira }) => (
            <tr key={o.kod}>
              <td>{sira}</td>
              <th scope="row"><a href={SITE.base + okulYolu(o.slug)}>{o.ad}<small>{[TURLER[o.programlar[0]!.tur].kisa, o.ilce.ad === "Merkez" ? o.il.ad : `${o.ilce.ad} / ${o.il.ad}`].join(" · ")}</small></a></th>
              <td>{puanYaz(o.taban)}</td><td>{yuzdeYaz(yuzdelik(o.taban!))}</td>
            </tr>
          ))}</tbody>
        </table></div>
        <KaynakNotu />
        <AdSlot yer="sonuc" />
        <Baglantilar baslik="Okul türlerine göre" liste={TUR_GRUPLARI.map((g): [string, string] => [cumleBasi(g.cogul), turYolu(g)])} />
        <Baglantilar baslik="En çok okulun bulunduğu iller" liste={ilDag.slice(0, 6).map(([il]): [string, string] => [`${il.ad} liseleri`, ilYolu(il)])} />
      </div>
    </main>
  );
}
