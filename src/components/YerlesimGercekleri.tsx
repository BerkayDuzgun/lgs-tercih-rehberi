"use client";
import yerlesim from "../../public/data/yerlesim.json" with { type: "json" };
import { sayiYaz, yuzdeYaz } from "@/lib/bicim";
import { TURLER, type OkulTuru } from "@/lib/okul";
import { useYuzdelik } from "@/lib/store";

/** MEB ÖDSGM 2026 ilk yerleştirme raporu (public/data/yerlesim.json; koordinatörün veri hattı üretir) */
type Sira = { sira: number; ogrenci: number; yuzde: number };
type Doluluk = { kontenjan: number; tercihYapan: number; yerlesen: number; doluluk: number };
type Dilim5 = Record<string, { turler: Record<string, number>; toplam: number; yuzde: number }>;
const Y = yerlesim as unknown as {
  kaynak: string; url: string;
  merkezi: Record<string, Doluluk>; yerel: Record<string, Doluluk>;
  dilim5: Record<string, Dilim5>; tercihSirasi: Record<string, Sira[]>;
};
const yillar = Object.keys(Y.tercihSirasi).sort();
const SON = yillar[yillar.length - 1]!, ONCEKI = yillar.length > 1 ? yillar[yillar.length - 2]! : null;
const ilkUc = (l: Sira[]) => l.filter((x) => x.sira <= 3).reduce((t, x) => t + x.yuzde, 0);
/** Rapordaki okul türü adı → sitenin tür kimliği (TURLER.ad birebir aynı) */
const turBul = (ad: string) => (Object.keys(TURLER) as OkulTuru[]).find((k) => TURLER[k].ad === ad) ?? "diger";
const yuzde = (n: number) => yuzdeYaz(Math.round(n * 100) / 100);
const BIRLER = ["", "i", "si", "ü", "ü", "i", "sı", "si", "i", "u"];
const ONLAR = ["", "u", "si", "u", "ı", "si", "ı", "i", "i", "ı"];
/** İyelik eki, sayının okunuşundaki son sözcüğe göre: %69,86 → "sı" (seksen altı), %70 → "i" (yetmiş) */
export function yuzdeEki(n: number) {
  const s = yuzde(n).replace(/[^\d,]/g, "");
  const son = Number(s.includes(",") ? s.split(",")[1] : s);
  if (son === 0) return "ı";
  if (son % 10) return BIRLER[son % 10]!;
  if (son % 100) return ONLAR[(son % 100) / 10]!;
  return son % 1000 ? "ü" : "i";
}

/** Tercih sırasına göre yerleşme: son yıl çubuk, önceki yıl ince çizgi */
function TercihSirasi() {
  const son = Y.tercihSirasi[SON]!, once = ONCEKI ? Y.tercihSirasi[ONCEKI] ?? null : null;
  const enCok = Math.max(...son.map((x) => x.yuzde), ...(once ?? []).map((x) => x.yuzde));
  const dortVeSonra = son.filter((x) => x.sira >= 4).reduce((t, x) => t + x.yuzde, 0);
  return (
    <div data-testid="tercih-sirasi">
      <h3 className="font-semibold">Kaçıncı tercihine yerleşti?</h3>
      <p className="mt-1 text-[15px]">
        Merkezî puanla yerleşenlerin <b className="sayi" data-testid="ilk-uc" data-deger={Math.round(ilkUc(son) * 100) / 100}>{yuzde(ilkUc(son))}</b>&apos;{yuzdeEki(ilkUc(son))} ilk 3 tercihine yerleşti
        {once && <span className="text-soluk"> ({ONCEKI}: <span className="sayi">{yuzde(ilkUc(once))}</span>)</span>}.
        Ama her 4 öğrenciden 1&apos;inden fazlası (<span className="sayi">{yuzde(dortVeSonra)}</span>) 4. ya da daha sonraki tercihine yerleşti:
        listenin alt sıraları da iş görüyor, 10 tercihin hepsini doldurmak boşta kalma riskini azaltır.
      </p>
      {once && (
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-soluk" aria-hidden>
          <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2.5 w-5 rounded-sm bg-cam" />{SON}</span>
          <span className="inline-flex items-center gap-1.5"><span className="inline-block h-3.5 w-0.5 bg-murekkep" />{ONCEKI}</span>
        </p>
      )}
      <ol className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-1.5" aria-label={`Tercih sırasına göre yerleşen öğrenci oranı, ${SON}`}>
        {son.map((x) => {
          const o = once?.find((z) => z.sira === x.sira);
          return (
            <li key={x.sira} className="grid grid-cols-[minmax(0,4.25rem)_minmax(0,1fr)_minmax(0,4.25rem)] items-center gap-2 text-sm" data-sira={x.sira} data-yuzde={x.yuzde}
              title={`${x.sira}. tercih: ${SON} ${yuzdeYaz(x.yuzde)} (${sayiYaz(x.ogrenci)} öğrenci)${o ? ` · ${ONCEKI} ${yuzdeYaz(o.yuzde)}` : ""}`}>
              <span className="text-soluk">{x.sira}. tercih</span>
              <span className="relative h-4">
                <span className="absolute inset-y-0 left-0 rounded-r-sm bg-cam" style={{ width: `max(2px, ${(x.yuzde / enCok) * 100}%)` }} />
                {o && <span className="absolute -inset-y-0.5 w-0.5 bg-murekkep" style={{ left: `${(o.yuzde / enCok) * 100}%` }} aria-hidden />}
              </span>
              <span className="sayi text-right">{yuzdeYaz(x.yuzde)}<span className="sr-only">{o ? `, ${ONCEKI}: ${yuzdeYaz(o.yuzde)}` : ""}</span></span>
            </li>
          );
        })}
      </ol>
      <details className="mt-2">
        <summary className="flex min-h-11 cursor-pointer items-center text-[15px] font-medium text-cam">Tablo olarak gör</summary>
        <div className="overflow-x-auto">
          <table className="sayi w-full min-w-[18rem] text-right text-sm">
            <thead className="text-soluk">
              <tr className="border-b border-cizgi">
                <th scope="col" className="py-1 text-left font-medium">Tercih</th>
                <th scope="col" className="font-medium">{SON} öğrenci</th><th scope="col" className="font-medium">{SON}</th>
                {once && <th scope="col" className="font-medium">{ONCEKI}</th>}
              </tr>
            </thead>
            <tbody>
              {son.map((x) => (
                <tr key={x.sira} className="border-b border-cizgi">
                  <th scope="row" className="py-1 text-left font-sans font-medium">{x.sira}.</th>
                  <td>{sayiYaz(x.ogrenci)}</td><td>{yuzdeYaz(x.yuzde)}</td>
                  {once && <td>{yuzdeYaz(once.find((z) => z.sira === x.sira)?.yuzde)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

function DolulukKutusu({ ad, k, testid }: { ad: string; k: string; testid: string }) {
  const s = (k === "merkezi" ? Y.merkezi : Y.yerel)[SON]!, o = ONCEKI ? (k === "merkezi" ? Y.merkezi : Y.yerel)[ONCEKI] ?? null : null;
  return (
    <div className="bg-krem p-3" data-testid={testid} data-doluluk={s.doluluk}>
      <p className="text-sm font-semibold">{ad}</p>
      <p className="sayi mt-1 text-2xl font-semibold">{yuzdeYaz(s.doluluk)}<span className="ml-1 text-sm font-normal text-soluk">dolu</span></p>
      <p className="sayi mt-1 text-sm text-soluk">{sayiYaz(s.yerlesen)} / {sayiYaz(s.kontenjan)} kontenjan</p>
      <p className="sayi text-sm text-soluk">{sayiYaz(s.tercihYapan)} tercih yapan</p>
      {o && <p className="sayi text-sm text-soluk">{ONCEKI}: {yuzdeYaz(o.doluluk)}</p>}
    </div>
  );
}

/** %5'lik dilimdekilerin yerleştiği okul türleri; yalnız aday bu dilimdeyse gösterilir */
function Dilim5({ dilim }: { dilim: number }) {
  const t = Y.dilim5[SON]?.Toplam;
  if (!t) return null;
  const ilk3 = ["1", "2", "3"].reduce((s, k) => s + (Y.dilim5[SON]?.[k]?.yuzde ?? 0), 0);
  const turler = Object.entries(t.turler).map(([ad, n]) => ({ ad, n, tur: turBul(ad), oran: (n / t.toplam) * 100 })).sort((a, b) => b.n - a.n);
  const enCok = turler[0]?.oran ?? 100;
  return (
    <div data-testid="dilim5">
      <h3 className="font-semibold">Dilimin (≈ <span className="sayi">{yuzdeYaz(dilim)}</span>) ilk %5 içinde: bu dilimdekiler nereye yerleşti?</h3>
      <p className="mt-1 text-[15px]">
        {SON}&apos;da ilk %5&apos;teki <span className="sayi">{sayiYaz(t.toplam)}</span> öğrencinin <span className="sayi">{yuzde(ilk3)}</span>&apos;{yuzdeEki(ilk3)} ilk 3 tercihinden birine yerleşti.
        Okul türüne göre dağılım:
      </p>
      <ul className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-1.5">
        {turler.map((x) => (
          <li key={x.ad} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_minmax(0,4.25rem)] items-center gap-2 text-sm sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_4.25rem]"
            data-tur={x.tur} title={`${x.ad}: ${sayiYaz(x.n)} öğrenci`}>
            <span className="truncate">{TURLER[x.tur].kisa}</span>
            <span className="relative h-4"><span className={`absolute inset-y-0 left-0 rounded-r-sm ${TURLER[x.tur].zemin}`} style={{ width: `max(2px, ${(x.oran / enCok) * 100}%)` }} /></span>
            <span className="sayi text-right">{yuzde(x.oran)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "Resmî yerleştirme gerçekleri" paneli; dilim verilirse ve ≤ 5 ise %5 dilim bölümü de çıkar */
export function YerlesimGercekleri({ dilim }: { dilim: number | null }) {
  return (
    <section aria-labelledby="yerlesim-baslik" className="kutu" data-testid="yerlesim">
      <p className="etiket">Resmî veri · MEB {SON}</p>
      <h2 id="yerlesim-baslik" className="mt-1 text-xl font-semibold">{SON} yerleştirmesinden gerçekler</h2>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-6">
        <TercihSirasi />
        <div>
          <h3 className="font-semibold">Kontenjanlar ne kadar doldu?</h3>
          <div className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2">
            <DolulukKutusu ad="Merkezî sınavla alan okullar" k="merkezi" testid="doluluk-merkezi" />
            <DolulukKutusu ad="Yerel yerleştirme (adrese göre)" k="yerel" testid="doluluk-yerel" />
          </div>
          <p className="mt-2 text-sm text-soluk">Merkezî puanla alan okullarda kontenjan başına yaklaşık <span className="sayi">{(Y.merkezi[SON]!.tercihYapan / Y.merkezi[SON]!.kontenjan).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}</span> tercih yapan öğrenci vardı.</p>
        </div>
        {dilim != null && dilim <= 5 && <Dilim5 dilim={dilim} />}
      </div>
      <p className="mt-4 border-t border-cizgi pt-2 text-xs text-soluk" data-testid="yerlesim-kaynak">
        Kaynak: <a className="underline underline-offset-2 hover:text-cam" href={Y.url} target="_blank" rel="noopener noreferrer">{Y.kaynak}</a>. Oranlar ilk yerleştirmeye aittir; nakil ve ek yerleştirme dahil değildir.
      </p>
    </section>
  );
}

/** Kayıtlı dilimle (localStorage) kullanılan sürüm: /tercihlerim */
export function YerlesimGercekleriKayitli() {
  const dilim = useYuzdelik();
  return <YerlesimGercekleri dilim={dilim} />;
}
