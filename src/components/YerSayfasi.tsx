import Link from "next/link";
import { okulKaynakNotu } from "@/lib/kaynakNotu";
import { AdSlot } from "./AdSlot";
import { SayfaBandi } from "./Kabuk";
import { Ld, kirinti } from "./Ld";
import { alanYaz } from "@/lib/alan";
import { puanYaz, sayiYaz, tarihYaz, yuzdeYaz } from "@/lib/bicim";
import { yuzdelik } from "@/lib/hesap";
import { TURLER, type OkulTuru, type Program } from "@/lib/okul";
import { SITE } from "@/lib/site";
import { ilTurAdresi } from "@/lib/turVerisi";
import { ILLER, SATIR_SINIRI, VERI, ilYolu, ilceAdi, ilceYolu, programOkulYolu, type Il, type Ilce, VERI_ETIKETI } from "@/lib/yerVerisi";
import { EGRI_YILI, VERI_YILI } from "@/lib/yil";

/** Bu sayıdan az programı olan ilde başka illere ve pansiyona yönlendiren bölüm çıkar */
const AZ_PROGRAM = 10;
const okulSayisi = (l: Program[]) => new Set(l.map((p) => p.kod)).size;
/** Program listesi taban sırasındadır: ilk ve son dolu taban */
const uclar = (l: Program[]) => { const d = l.filter((p) => p.taban != null); return { ust: d[0], alt: d.at(-1) }; };
const dilim = (p: Program) => (p.taban == null ? "—" : yuzdeYaz(yuzdelik(p.taban)));

/** Özet cümlesi: sayfadaki verinin gerçek sayıları; meta açıklama da aynı sayılardan kurulur */
function yerOzeti(l: Program[]) {
  return { program: l.length, okul: okulSayisi(l), ...uclar(l), bos: l.reduce((t, p) => t + (p.bosKontenjan ?? 0), 0) };
}

/** İl ve ilçe açılış sayfası. Sunucuda çizilir: tablo HTML'dedir, istemciye veri gönderilmez. */
export function YerSayfasi({ il, ilce }: { il: Il; ilce?: Ilce }) {
  const yer = ilce ?? il, l = yer.programlar, o = yerOzeti(l);
  const ad = ilce ? ilceAdi(il, ilce) : il.ad;
  const turler = (Object.keys(TURLER) as OkulTuru[]).map((t) => [t, l.filter((p) => p.tur === t)] as const).filter(([, x]) => x.length);
  const araAdresi = `/?il=${encodeURIComponent(il.ad)}${ilce ? `&ilce=${encodeURIComponent(ilce.ad)}` : ""}`;
  const yol: [string, string][] = [["Lise ara", "/"], ["İller", "/il/"], [il.ad, ilYolu(il)], ...(ilce ? [[ilce.ad, ilceYolu(il, ilce)] as [string, string]] : [])];
  const digerIlceler = il.ilceler.filter((x) => x.sayfa && x !== ilce);
  const sira = ILLER.indexOf(il), bas = Math.max(0, Math.min(ILLER.length - 9, sira - 4));
  const komsu = ILLER.slice(bas, bas + 9).filter((x) => x !== il);
  return (
    <main>
      <Ld veri={kirinti(yol)} />
      <SayfaBandi genislik="max-w-4xl" etiket={VERI_ETIKETI} baslik={`${ad} liseleri taban puanları ${VERI_YILI}`} />
      <div className="mx-auto max-w-4xl px-4 pt-4 pb-10">
        <SayfaYolu yol={yol} />

        <p className="mt-3 max-w-2xl" data-testid="yer-ozet">
          {ilce ? `${il.ad} ilinin ${ilce.ad} ilçesinde` : `${il.ad} ilinde`} merkezî sınavla (LGS) öğrenci alan {sayiYaz(o.okul)} okulda {sayiYaz(o.program)} program var.{" "}
          {o.ust && o.alt && (o.ust === o.alt
            ? <>Tabanı oluşan tek program {o.ust.ad}: {puanYaz(o.ust.taban)} puan (yaklaşık {dilim(o.ust)} dilim).</>
            : <>e-Okul&apos;daki güncel tabanlar {puanYaz(o.alt.taban)} ile {puanYaz(o.ust.taban)} arasında; en yüksek taban {o.ust.ad} için (yaklaşık {dilim(o.ust)} dilim).</>)}{" "}
          {!o.ust && "Bu programlarda henüz taban puan oluşmamış. "}
          Şu an toplam {sayiYaz(o.bos)} boş yer görünüyor.
        </p>
        <Link prefetch={false} href={araAdresi} className="dugme-ana mt-4">Dilimine göre süz ve listele</Link>

        <h2 className="mt-10 text-xl font-semibold">Okul türüne göre taban aralığı</h2>
        <div className="yer-kaydir"><table className="yer-tablo mt-3">
          <thead><tr><th scope="col">Tür</th><th scope="col">Program</th><th scope="col">En yüksek</th><th scope="col">En düşük</th></tr></thead>
          <tbody>{turler.map(([t, x]) => {
            const u = uclar(x);
            const a = ilce ? undefined : ilTurAdresi(il, t);
            return <tr key={t}><th scope="row">{a ? <a href={SITE.base + a}>{TURLER[t].ad}</a> : TURLER[t].ad}</th><td>{x.length}</td><td>{puanYaz(u.ust?.taban)}</td><td>{puanYaz(u.alt?.taban)}</td></tr>;
          })}</tbody>
        </table></div>

        <h2 className="mt-10 text-xl font-semibold">{ad} liseleri: taban puan ve yüzdelik dilim</h2>
        {l.length > SATIR_SINIRI && <p className="mt-2 text-[15px] text-soluk">Tabanı en yüksek {SATIR_SINIRI} program. Tamamı için aşağıdan ilçe seç ya da <a className="text-cam underline underline-offset-4" href={SITE.base + araAdresi}>lise aramayı</a> kullan.</p>}
        <div className="yer-kaydir"><table className="yer-tablo mt-3" data-testid="yer-okullar">
          <thead><tr><th scope="col">Okul</th><th scope="col">Taban</th><th scope="col">≈ Dilim</th><th scope="col">Boş yer</th></tr></thead>
          <tbody>{l.slice(0, SATIR_SINIRI).map((p) => (
            <tr key={p.id}>
              {/* Düz bağlantı: yüzlerce satırda önden yükleme olmasın */}
              <th scope="row"><a href={SITE.base + programOkulYolu(p)}>{p.ad}<small>{[TURLER[p.tur].kisa, ilce ? null : p.ilce && il.ilceler.find((x) => x.ham === p.ilce)?.ad, p.hazirlik ? "hazırlıklı" : null, p.dil, alanYaz(p.alan)].filter(Boolean).join(" · ")}</small></a></th>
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

        <AdSlot yer="sonuc" />

        {!ilce && il.ilceler.length > 1 && (
          <>
            <h2 className="mt-10 text-xl font-semibold">{il.ad} ilçelerine göre</h2>
            <div className="yer-kaydir"><table className="yer-tablo mt-3">
              <thead><tr><th scope="col">İlçe</th><th scope="col">Program</th><th scope="col">En yüksek</th><th scope="col">En düşük</th></tr></thead>
              <tbody>{il.ilceler.map((x) => {
                const u = uclar(x.programlar);
                return <tr key={x.slug}><th scope="row">{x.sayfa ? <a href={SITE.base + ilceYolu(il, x)}>{x.ad}</a> : x.ad}</th><td>{x.programlar.length}</td><td>{puanYaz(u.ust?.taban)}</td><td>{puanYaz(u.alt?.taban)}</td></tr>;
              })}</tbody>
            </table></div>
          </>
        )}
        {!ilce && l.length < AZ_PROGRAM && (
          <section className="mt-10 max-w-2xl" data-testid="az-okul">
            <h2 className="text-xl font-semibold">{il.ad} dışındaki seçenekler</h2>
            <p className="mt-2">{il.ad} ilinde merkezî sınavla öğrenci alan {sayiYaz(o.okul)} okul var. Merkezî yerleştirmede Türkiye&apos;nin her yerindeki sınavla öğrenci alan okulları tercih edebilirsin. Pansiyonlu okullar ayrı bir ekrandan, en fazla 5 okul olarak tercih edilir.</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              <li><Link prefetch={false} className="secim" href="/rehber/pansiyonlu-okul-nasil-bulunur/">Pansiyonlu okul nasıl bulunur?</Link></li>
              <li><Link prefetch={false} className="secim" href="/rehber/lgs-tercih-nasil-yapilir/#kac-tercih-hakkin-var">Kaç tercih hakkın var?</Link></li>
              <li><Link prefetch={false} className="secim" href="/">Bütün Türkiye&apos;de dilimine göre ara</Link></li>
            </ul>
          </section>
        )}
        {ilce && digerIlceler.length > 0 && <Baglantilar baslik={`${il.ad} ilinin diğer ilçeleri`} liste={digerIlceler.map((x) => [x.ad, ilceYolu(il, x)])} />}
        {!ilce && <Baglantilar baslik="Diğer iller" liste={[...komsu.map((x): [string, string] => [x.ad, ilYolu(x)]), ["Bütün iller", "/il/"]]} />}
        <p className="mt-8 text-[15px]">
          Puanını bilmiyor musun? <Link prefetch={false} href="/hesapla/" className="inline-flex min-h-11 items-center text-cam underline underline-offset-4">Netlerinden LGS puanını ve yüzdelik dilimini hesapla</Link>
        </p>
      </div>
    </main>
  );
}

export function Baglantilar({ baslik, liste }: { baslik: string; liste: [string, string][] }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold">{baslik}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {liste.map(([a, y]) => <li key={y}><a className="secim" href={SITE.base + y}>{a}</a></li>)}
      </ul>
    </section>
  );
}

/** Görünür sayfa yolu; JSON-LD BreadcrumbList ile aynı liste */
export function SayfaYolu({ yol }: { yol: [string, string][] }) {
  return (
    <nav aria-label="Sayfa yolu" className="text-[15px]">
      <ol className="flex flex-wrap items-center gap-x-2">
        {yol.map(([a, y], i) => (
          <li key={y} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden className="text-soluk">/</span>}
            {i < yol.length - 1 ? <Link prefetch={false} href={y} className="-mx-3 inline-flex min-h-11 items-center px-3 text-cam underline decoration-cizgi-koyu underline-offset-4">{a}</Link>
              : <span aria-current="page" className="inline-flex min-h-11 items-center">{a}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
