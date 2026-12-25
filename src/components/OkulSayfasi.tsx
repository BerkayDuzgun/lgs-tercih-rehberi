import Link from "next/link";
import { okulKaynakNotu } from "@/lib/kaynakNotu";
import type { ReactNode } from "react";
import { AdSlot } from "./AdSlot";
import { OkulEylem, SatirEkle } from "./OkulEylem";
import { SayfaBandi } from "./Kabuk";
import { Ld, kirinti } from "./Ld";
import { Baglantilar, SayfaYolu } from "./YerSayfasi";
import { alanYaz } from "@/lib/alan";
import { puanYaz, sayiYaz, tarihYaz, yuzdeYaz } from "@/lib/bicim";
import { TURLER, gecmisi, type Program } from "@/lib/okul";
import { okulYolu } from "@/lib/okulSlug";
import { SITE } from "@/lib/site";
import { okulDilimi } from "@/lib/yon";
import { OKULLAR, VERI, ilYolu, ilceAdi, ilceYolu, sira, type Okul, VERI_ETIKETI } from "@/lib/yerVerisi";
import { EGRI_YILI, VERI_YILI } from "@/lib/yil";

/** İlçe tablosu ilçenin okul listesidir; "benzer" bağlantılar (il + başka iller) en çok 8 */
const BENZER_ILCE = 10, BENZER_IL = 4, BENZER_TR = 4;
const dilim = (p: Program) => yuzdeYaz(okulDilimi(p));
const ayni = (l: (string | null)[]) => [...new Set(l.filter((x): x is string => Boolean(x)))];
/** Tabana göre yakınlık; tabanı olmayan okullar sona, eşitlikte kurum kodu (belirlenimci) */
const yakinlik = (t: number | null) => (a: Okul, b: Okul) =>
  (t == null ? (b.taban ?? -1) - (a.taban ?? -1) : Math.abs((a.taban ?? -1e3) - t) - Math.abs((b.taban ?? -1e3) - t))
  || (a.kod < b.kod ? -1 : a.kod > b.kod ? 1 : 0);

function Satir({ ad, children }: { ad: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[9rem_1fr] gap-x-3 border-b border-cizgi py-2.5 last:border-0 max-[380px]:grid-cols-1">
      <dt className="text-[15px] text-soluk">{ad}</dt>
      <dd className="min-w-0 font-medium">{children}</dd>
    </div>
  );
}

function OkulTablosu({ l, testId, ilGoster = false }: { l: Okul[]; testId: string; ilGoster?: boolean }) {
  return (
    <div className="yer-kaydir"><table className="yer-tablo mt-3" data-testid={testId}>
      <thead><tr><th scope="col">Okul</th><th scope="col">Taban</th><th scope="col">≈ Dilim</th><th scope="col"><span className="sr-only">Listeye ekle</span></th></tr></thead>
      <tbody>{l.map((x) => {
        const p = x.programlar[0]!;
        return (
          <tr key={x.kod}>
            <th scope="row"><a href={SITE.base + okulYolu(x.slug)}>{x.ad}<small>{[ayni(x.programlar.map((y) => TURLER[y.tur].kisa)).join(", "), ilGoster ? ilceAdi(x.il, x.ilce) : x.ilce.ad].join(" · ")}</small></a></th>
            <td>{puanYaz(p.taban)}</td><td>{dilim(p)}</td><td className="w-12 align-middle"><SatirEkle p={p} /></td>
          </tr>
        );
      })}</tbody>
    </table></div>
  );
}

/** Önceki yıllar: veri hattı gecmis alanını eklerse tek satır; yoksa hiçbir şey çizilmez */
function Egilim({ p }: { p: Program }) {
  const g = gecmisi(p);
  if (!g.length) return null;
  return (
    <p className="mt-2 text-[15px]" data-testid="okul-egilim">
      <span className="text-soluk">Önceki yıllar ({p.turAdi}): </span>
      {g.map((y, i) => (
        <span key={y.yil}>{i > 0 && " → "}<span className="sayi">{y.yil}</span>: <span className="sayi">{[y.taban != null ? puanYaz(y.taban) : null, y.yuzdelik != null ? yuzdeYaz(y.yuzdelik) : null].filter(Boolean).join(" · ")}</span></span>
      ))}
      {VERI.gecmisKaynak && <span className="block text-sm text-soluk">Kaynak: {VERI.gecmisKaynak}. Yerleştirme tabanı, e-Okul'daki güncel tabandan farklıdır.</span>}
    </p>
  );
}

/** Okul açılış sayfası: yalnız e-Okul verisindeki alanlar. Sunucuda çizilir. */
export function OkulSayfasi({ o }: { o: Okul }) {
  const { il, ilce } = o, l = o.programlar, ana = l[0]!;
  const yerAd = ilce.ad === "Merkez" ? `${il.ad} Merkez` : ilce.ad;
  const yol: [string, string][] = [["Lise ara", "/"], ["İller", "/il/"], [il.ad, ilYolu(il)],
    ...(ilce.sayfa ? [[ilce.ad, ilceYolu(il, ilce)] as [string, string]] : []), [o.ad, okulYolu(o.slug)]];
  const ilcede = OKULLAR.filter((x) => x.ilce === ilce), ilde = OKULLAR.filter((x) => x.il === il);
  const si = sira(o, ilcede), sl = sira(o, ilde);
  const bos = l.some((p) => p.bosKontenjan != null) ? l.reduce((t, p) => t + (p.bosKontenjan ?? 0), 0) : null;
  const turAdlari = ayni(l.map((p) => p.turAdi));
  const diller = ayni(l.map((p) => p.dil)), hazirlikli = l.filter((p) => p.hazirlik);
  const komsu = ilcede.filter((x) => x !== o).sort(yakinlik(o.taban)).slice(0, BENZER_ILCE);
  const turler = new Set(l.map((p) => p.tur));
  const ayniTur = (x: Okul) => x.programlar.some((p) => turler.has(p.tur));
  const benzer = ilde.filter((x) => x.ilce !== ilce && ayniTur(x)).sort(yakinlik(o.taban)).slice(0, BENZER_IL);
  // Başka illerde aynı türde, tabanı en yakın okullar (tabansız okulda bu grup yok: yakınlık ölçülemez)
  const turkiye = o.taban == null ? [] : OKULLAR.filter((x) => x.il !== il && x.taban != null && ayniTur(x)).sort(yakinlik(o.taban)).slice(0, BENZER_TR);
  const ld = {
    "@graph": [kirinti(yol), {
      "@type": "HighSchool", "@id": `${SITE.url}${okulYolu(o.slug)}#okul`, name: o.ad, mainEntityOfPage: SITE.url + okulYolu(o.slug),
      address: { "@type": "PostalAddress", addressLocality: ilce.ad, addressRegion: il.ad, addressCountry: "TR" },
      identifier: { "@type": "PropertyValue", propertyID: "MEB kurum kodu", value: o.kod },
    }],
  };
  return (
    <main>
      <Ld veri={ld} />
      <SayfaBandi genislik="max-w-4xl" etiket={VERI_ETIKETI} baslik={`${o.ad} taban puanı ${VERI_YILI}`} />
      <div className="mx-auto max-w-4xl px-4 pt-4 pb-10">
        <SayfaYolu yol={yol} />
        <dl className="mt-3 grid grid-cols-3 divide-x divide-cizgi rounded-2xl border border-cizgi bg-yuzey" data-testid="okul-sayilar">
          {([["Taban", puanYaz(ana.taban), l.length > 1 ? "en yüksek program, güncel" : "güncel, ilk yerleştirme değil"], ["≈ Dilim", dilim(ana), "yaklaşık"], ["Boş yer", sayiYaz(bos), "güncel, toplam değil"]] as const).map(([a, d, n]) => (
            <div key={a} className="min-w-0 px-3 py-3 sm:px-4">
              <dt className="etiket leading-tight">{a}</dt>
              <dd className="sayi mt-1 text-[22px] leading-none font-semibold sm:text-3xl">{d}</dd>
              <dd className="mt-1.5 text-[13px] leading-snug text-soluk">{n}</dd>
            </div>
          ))}
        </dl>

        <OkulEylem l={l} />

        <p className="mt-3 max-w-2xl" data-testid="okul-ozet">
          {il.ad} ili {ilce.ad} ilçesindeki {o.ad}, merkezî sınavla (LGS) {l.length > 1 ? `${sayiYaz(l.length)} programa` : "bir programa"} öğrenci alıyor.{" "}
          {ana.taban == null
            ? "e-Okul'da bu okul için henüz taban puan oluşmamış. "
            : <>e-Okul&apos;daki güncel taban puanı {l.length > 1 && "en yüksek "}{puanYaz(ana.taban)} (yaklaşık {dilim(ana)} dilim).{" "}</>}
          {ana.taban != null && si.n > 1 && <>Bu taban, {yerAd} ilçesinde tabanı oluşan {sayiYaz(si.n)} okul arasında {sayiYaz(si.k)}., {il.ad} genelinde {sayiYaz(sl.n)} okul arasında {sayiYaz(sl.k)}. sırada.{" "}</>}
          {bos != null && <>Şu an {sayiYaz(bos)} güncel boş yer görünüyor.</>}
        </p>
        {l.map((p) => <Egilim key={p.id} p={p} />)}
        {!l.some((p) => gecmisi(p).length) && (
          <section aria-labelledby="gecen-yil-baslik" data-testid="gecen-yil" className="mt-4 max-w-2xl border-l-2 border-cizgi-koyu pl-4 text-[15px]">
            <h2 id="gecen-yil-baslik" className="font-semibold">Geçen yılın tabanı burada yok</h2>
            <p className="mt-1">
              Bu sitenin tek okul kaynağı e-Okul&apos;un güncel taban listesi; önceki yılların ve ilk yerleştirmenin tabanını içermiyor, biz de tahminle doldurmuyoruz.
              Yukarıdaki {puanYaz(ana.taban)}, {tarihYaz(VERI.okundu)} itibarıyla e-Okul&apos;da görünen ve nakillerle güncellenen tabandır.
              İlk yerleştirme tabanını okulun kendisinden ya da ilçe millî eğitim müdürlüğünden sorabilirsin.
              Puanlar yıldan yıla kaydığı için kıyas yaparken{" "}
              <a className="text-cam underline underline-offset-4" href={`${SITE.base}/rehber/yuzdelik-dilim-nedir/`}>yüzdelik dilime bakmak</a> daha sağlamdır.
            </p>
          </section>
        )}

        <h2 className="mt-10 text-xl font-semibold">Taban puanı, yüzdelik dilim ve boş yer</h2>
        <div className="yer-kaydir"><table className="yer-tablo mt-3" data-testid="okul-programlar">
          <thead><tr><th scope="col">Program</th><th scope="col">Taban</th><th scope="col">≈ Dilim</th><th scope="col">Boş yer</th></tr></thead>
          <tbody>{l.map((p) => (
            <tr key={p.id}>
              <th scope="row"><a rel="nofollow" href={`${SITE.base}/?ayrinti=${p.id}`} data-p={p.id}>{p.turAdi}<small>{[p.hazirlik ? "hazırlıklı" : null, p.dil, alanYaz(p.alan)].filter(Boolean).join(" · ") || TURLER[p.tur].kisa}</small></a></th>
              <td>{puanYaz(p.taban)}</td><td>{dilim(p)}</td><td>{sayiYaz(p.bosKontenjan)}</td>
            </tr>
          ))}</tbody>
        </table></div>
        <p className="mt-3 max-w-[75ch] text-sm text-soluk">
          {okulKaynakNotu(VERI.kaynak, VERI.okundu)} Taban, e-Okul&apos;daki güncel emsal puandır ve nakillerle değişir; ilk yerleştirme tabanından farklı olabilir.
          Çizgi (—), puan oluşmadığını ya da bilginin kaynakta olmadığını gösterir. Boş yer güncel boş kontenjandır, toplam kontenjan değildir.
          Dilimler, {EGRI_YILI} puan–yüzdelik eğrisiyle tabandan yaklaşık hesaplanır.{" "}
          <a className="text-cam underline underline-offset-4" href={`${SITE.base}/rehber/yuzdelik-dilim-nedir/`}>Yüzdelik dilim nedir?</a>{" · "}
          <a className="text-cam underline underline-offset-4" href={`${SITE.base}/rehber/nakil-bos-kontenjan-emsal-puan/`}>Emsal puan ve boş kontenjan</a>
        </p>

        <h2 className="mt-10 text-xl font-semibold">Okul bilgileri</h2>
        <dl className="mt-2">
          <Satir ad={turAdlari.length > 1 ? "Okul türleri" : "Okul türü"}>{turAdlari.join(", ")}</Satir>
          <Satir ad="İl / ilçe">
            <a className="text-cam underline underline-offset-4" href={SITE.base + ilYolu(il)}>{il.ad}</a>{" / "}
            {ilce.sayfa ? <a className="text-cam underline underline-offset-4" href={SITE.base + ilceYolu(il, ilce)}>{ilce.ad}</a> : ilce.ad}
          </Satir>
          <Satir ad="Hazırlık sınıfı">{hazirlikli.length === 0 ? "Yok" : hazirlikli.length === l.length ? "Var" : `${hazirlikli.length} programda var`}</Satir>
          <Satir ad="Yabancı dil">{diller.length ? diller.join(", ") : "—"}</Satir>
          <Satir ad="Pansiyon">Bilinmiyor: e-Okul taban listesinde bu bilgi yok.{" "}
            <a className="font-normal text-cam underline underline-offset-4" href={`${SITE.base}/rehber/pansiyonlu-okul-nasil-bulunur/`}>Pansiyonlu okul nasıl bulunur?</a></Satir>
          <Satir ad="Kurum kodu"><span className="sayi">{o.kod}</span></Satir>
        </dl>

        <AdSlot yer="sonuc" />

        <h2 className="mt-10 text-xl font-semibold">{ilceAdi(il, ilce)}: diğer okullar</h2>
        {komsu.length > 0 && <p className="mt-1 text-[15px] text-soluk">Tabanı bu okula yakın olandan uzak olana doğru.</p>}
        {komsu.length ? <OkulTablosu l={komsu} testId="okul-ilcede" /> : <p className="mt-2 text-[15px] text-soluk">Bu ilçede LGS ile öğrenci alan başka okul yok.</p>}
        {benzer.length > 0 && (
          <>
            <h2 className="mt-10 text-xl font-semibold">{il.ad} ilinde benzer okullar</h2>
            <p className="mt-1 text-[15px] text-soluk">Başka ilçelerde, aynı türde ve tabanı bu okula en yakın olanlar.</p>
            <OkulTablosu l={benzer} testId="okul-benzer" />
          </>
        )}
        {turkiye.length > 0 && (
          <>
            <h2 className="mt-10 text-xl font-semibold">Başka illerde benzer okullar</h2>
            <p className="mt-1 text-[15px] text-soluk">Aynı türde ve tabanı bu okula en yakın olanlar.</p>
            <OkulTablosu l={turkiye} testId="okul-turkiye" ilGoster />
          </>
        )}
        <Baglantilar baslik="Bölgedeki bütün liseler" liste={[
          [`${il.ad} liseleri`, ilYolu(il)], ...(ilce.sayfa ? [[`${ilceAdi(il, ilce)} liseleri`, ilceYolu(il, ilce)] as [string, string]] : []), ["Bütün iller", "/il/"],
        ]} />
        <p className="mt-8 text-[15px]">
          Puanını bilmiyor musun? <Link prefetch={false} href="/hesapla/" className="inline-flex min-h-11 items-center text-cam underline underline-offset-4">Netlerinden LGS puanını ve yüzdelik dilimini hesapla</Link>
        </p>
      </div>
    </main>
  );
}
