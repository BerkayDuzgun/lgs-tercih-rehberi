import Link from "next/link";
import { AdSlot } from "./AdSlot";
import { SayfaBandi } from "./Kabuk";
import { Ld, kirinti } from "./Ld";
import { Baglantilar, SayfaYolu } from "./YerSayfasi";
import { alanYaz } from "@/lib/alan";
import { puanYaz, sayiYaz, tarihYaz, yuzdeYaz } from "@/lib/bicim";
import { yuzdelik } from "@/lib/hesap";
import type { Program } from "@/lib/okul";
import { SITE } from "@/lib/site";
import { EN_YUKSEK_YOLU, IL_TUR_SATIR, TUR_GRUPLARI, TUR_SATIR, cumleBasi, ilTurYolu, turYolu, type TurGrubu } from "@/lib/turVerisi";
import { ILLER, VERI, VERI_ETIKETI, ilYolu, programOkulYolu, type Il } from "@/lib/yerVerisi";

const dilim = (p: Program) => (p.taban == null ? "—" : yuzdeYaz(yuzdelik(p.taban)));
const okulSayisi = (l: Program[]) => new Set(l.map((p) => p.kod)).size;

/** Tablo altındaki kaynak ve tanım satırı: il ve tür sayfalarında aynı */
export function KaynakNotu() {
  return (
    <p className="mt-3 text-sm text-soluk">
      Kaynak: {VERI.kaynak}, {tarihYaz(VERI.okundu)}. Taban, e-Okul&apos;daki güncel emsal puandır ve nakillerle değişir; ilk yerleştirme tabanından farklı olabilir.
      Çizgi (—), puan oluşmadığını ya da bilginin kaynakta olmadığını gösterir. Boş yer güncel boş kontenjandır, toplam kontenjan değildir.
      Dilimler, 2026 puan–yüzdelik eğrisiyle tabandan yaklaşık hesaplanır.{" "}
      <a className="text-cam underline underline-offset-4" href={`${SITE.base}/rehber/yuzdelik-dilim-nedir/`}>Yüzdelik dilim nedir?</a>{" · "}
      <a className="text-cam underline underline-offset-4" href={`${SITE.base}/rehber/nakil-bos-kontenjan-emsal-puan/`}>Emsal puan ve boş kontenjan</a>
    </p>
  );
}

/** Ülke geneli tür sayfası (il yoksa) ya da il × tür sayfası. Sunucuda çizilir; bütün sayılar veriden. */
export function TurSayfasi({ g, il }: { g: TurGrubu; il?: Il }) {
  const l = il ? g.iller.find((x) => x.il === il)!.programlar : g.programlar;
  const d = l.filter((p) => p.taban != null), ust = d[0], alt = d.at(-1);
  const satir = il ? IL_TUR_SATIR : TUR_SATIR;
  const bos = l.reduce((t, p) => t + (p.bosKontenjan ?? 0), 0);
  const ad = (il ? `${il.ad} ` : "") + g.cogul;
  const yol: [string, string][] = [["Lise ara", "/"], ["Okul türleri", "/tur/"], [cumleBasi(g.cogul), turYolu(g)], ...(il ? [[il.ad, ilTurYolu(g, il)] as [string, string]] : [])];
  const araAdresi = `/?tur=${g.tur}${il ? `&il=${encodeURIComponent(il.ad)}` : ""}`;
  const yerAdi = (p: Program) => { const i = ILLER.find((x) => x.ham === p.il)!; const c = i.ilceler.find((x) => x.ham === p.ilce)?.ad; return il ? c : `${c} / ${i.ad}`; };
  // Kardeş sayfalar: aynı ildeki diğer türler; aynı türde sayfası olan iller
  const ayniIl = il ? TUR_GRUPLARI.filter((x) => x !== g && x.iller.some((y) => y.il === il && y.sayfa)) : [];
  const sayfaliIller = g.iller.filter((x) => x.sayfa && x.il !== il);
  const ilSira = il ? sayfaliIller.findIndex((x) => x.il.ad.localeCompare(il.ad, "tr") > 0) : 0;
  const komsu = il ? [...sayfaliIller.slice(Math.max(0, ilSira - 4), ilSira), ...sayfaliIller.slice(ilSira, ilSira + 4)] : [];
  return (
    <main>
      <Ld veri={kirinti(yol)} />
      <SayfaBandi genislik="max-w-4xl" etiket={VERI_ETIKETI} baslik={`${cumleBasi(ad)} taban puanları 2026`} />
      <div className="mx-auto max-w-4xl px-4 pt-4 pb-10">
        <SayfaYolu yol={yol} />
        <p className="mt-3 max-w-2xl" data-testid="tur-ozet">
          {il ? `${il.ad} ilinde` : "Türkiye genelinde"} merkezî sınavla (LGS) öğrenci alan {sayiYaz(okulSayisi(l))} {g.tekil} var; bunlarda {sayiYaz(l.length)} program bulunuyor.{" "}
          {ust && alt && ust !== alt && <>e-Okul&apos;daki güncel tabanlar {puanYaz(alt.taban)} ile {puanYaz(ust.taban)} arasında; en yüksek taban {ust.ad}{il ? "" : ` (${ILLER.find((x) => x.ham === ust.il)!.ad})`} için (yaklaşık {dilim(ust)} dilim).</>}{" "}
          {d.length < l.length && `${sayiYaz(l.length - d.length)} programda taban oluşmamış. `}
          Şu an toplam {sayiYaz(bos)} boş yer görünüyor.
        </p>
        <Link prefetch={false} href={araAdresi} className="dugme-ana mt-4">Dilimine göre süz ve listele</Link>

        <h2 className="mt-10 text-xl font-semibold">{cumleBasi(ad)}: taban puan ve yüzdelik dilim</h2>
        {l.length > satir && <p className="mt-2 text-[15px] text-soluk" data-testid="tur-kesik">Tabanı en yüksek {satir} program. Tamamı ({sayiYaz(l.length)}) için <a className="text-cam underline underline-offset-4" href={SITE.base + araAdresi}>lise aramayı</a> kullan.</p>}
        <div className="yer-kaydir"><table className="yer-tablo mt-3" data-testid="tur-okullar">
          <thead><tr><th scope="col">Okul</th><th scope="col">Taban</th><th scope="col">≈ Dilim</th><th scope="col">Boş yer</th></tr></thead>
          <tbody>{l.slice(0, satir).map((p) => (
            <tr key={p.id}>
              <th scope="row"><a href={SITE.base + programOkulYolu(p)}>{p.ad}<small>{[yerAdi(p), p.hazirlik ? "hazırlıklı" : null, p.dil, alanYaz(p.alan)].filter(Boolean).join(" · ")}</small></a></th>
              <td>{puanYaz(p.taban)}</td><td>{dilim(p)}</td><td>{sayiYaz(p.bosKontenjan)}</td>
            </tr>
          ))}</tbody>
        </table></div>
        <KaynakNotu />

        <AdSlot yer="sonuc" />

        {!il && (
          <>
            <h2 className="mt-10 text-xl font-semibold">İllere göre {g.cogul}</h2>
            <div className="yer-kaydir"><table className="yer-tablo mt-3" data-testid="tur-iller">
              <thead><tr><th scope="col">İl</th><th scope="col">Program</th><th scope="col">En yüksek</th><th scope="col">En düşük</th></tr></thead>
              <tbody>{g.iller.map((x) => {
                const t = x.programlar.filter((p) => p.taban != null);
                return <tr key={x.il.slug}><th scope="row"><a href={SITE.base + (x.sayfa ? ilTurYolu(g, x.il) : ilYolu(x.il))}>{x.il.ad}</a></th><td>{x.programlar.length}</td><td>{puanYaz(t[0]?.taban)}</td><td>{puanYaz(t.at(-1)?.taban)}</td></tr>;
              })}</tbody>
            </table></div>
            <p className="mt-2 text-sm text-soluk">Bağlantı, ilin {g.cogul} sayfasına ya da (sayfası yoksa) il sayfasına gider.</p>
          </>
        )}
        {il && <Baglantilar baslik={`${il.ad} ilinde`} liste={[[`${il.ad} liseleri (bütün türler)`, ilYolu(il)], ...ayniIl.map((x): [string, string] => [`${il.ad} ${x.cogul}`, ilTurYolu(x, il)])]} />}
        {il && komsu.length > 0 && <Baglantilar baslik={`Diğer illerde ${g.cogul}`} liste={[...komsu.map((x): [string, string] => [x.il.ad, ilTurYolu(g, x.il)]), [`Türkiye geneli ${g.cogul}`, turYolu(g)]]} />}
        {!il && <Baglantilar baslik="Diğer okul türleri" liste={[...TUR_GRUPLARI.filter((x) => x !== g).map((x): [string, string] => [cumleBasi(x.cogul), turYolu(x)]), ["En yüksek tabanlı 100 lise", EN_YUKSEK_YOLU]]} />}
        <p className="mt-8 text-[15px]">
          Türler neyle ayrılır? <Link prefetch={false} href="/rehber/lise-turleri/" className="inline-flex min-h-11 items-center text-cam underline underline-offset-4">Lise türleri ve farkları</Link>
          {" · "}<Link prefetch={false} href="/hesapla/" className="inline-flex min-h-11 items-center text-cam underline underline-offset-4">Netlerinden puanını hesapla</Link>
        </p>
      </div>
    </main>
  );
}
