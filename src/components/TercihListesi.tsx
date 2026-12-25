"use client";
import { ArrowDown, ArrowUp, ArrowUpToLine, Check, Columns3, Copy, MessageCircle, Printer, Share2, Trash2 } from "lucide-react";
import { GelenListe, paylasimAdresi } from "./GelenListe";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { girdiOku, girdiYaz, puanYaz, sayiYaz, tarihYaz, yuzdeYaz } from "@/lib/bicim";
import { KAYNAK, yuzdelik } from "@/lib/hesap";
import { TURLER, type Program } from "@/lib/okul";
import { KIYAS_SINIRI, TERCIH_SINIRI, kiyasDegistir, listeDegistir, tasi, useBozukKayit, useKiyas, useListe, usePuan, useYuzdelik, yaz } from "@/lib/store";
import { YONLER, YON_SIRASI, adaydanIyi, bosYonSayaci, cokZorCogu, okulDilimi, yon, yonAciklama } from "@/lib/yon";
import { BrandLogo } from "./BrandLogo";
import { YonEtiketi } from "./OkulKarti";
import { BOS_YOK, okulAlt, useOkulVerisi, yer } from "./okulYardim";
import { EGRI_YILI, KAYNAK_YILI } from "@/lib/yil";

const yuvarla = (n: number) => Math.round(n * 100) / 100;
const bos = () => () => {};
/** Tarih yalnızca tarayıcıda: derleme anındaki tarihle hidrasyon uyuşmazlığı olmasın */
const useBugun = () => useSyncExternalStore(bos, () => tarihYaz(new Date()), () => "");

/** Yüzdelik dilim: listenin kalbi. Kayıtlıysa büyük gösterilir, değilse kısa giriş. */
function DilimAlani({ dilim, puan }: { dilim: number | null; puan: number | null }) {
  const [duzenle, setDuzenle] = useState(false);
  const [dGiris, setDGiris] = useState("");
  const [pGiris, setPGiris] = useState("");
  const [hata, setHata] = useState("");

  const ac = () => { setDGiris(girdiYaz(dilim)); setPGiris(girdiYaz(puan)); setHata(""); setDuzenle(true); };
  const dilimKaydet = (e: FormEvent) => {
    e.preventDefault();
    const v = girdiOku(dGiris);
    if (v == null || v <= 0 || v > 100) return setHata("Dilim 0’dan büyük, en çok 100 olmalı (ör. 3,45).");
    yaz<number | null>("yuzdelik", v);
    // Elle girilen dilim, kayıtlı puanla çelişebilir: puanı bırak
    if (puan != null && yuvarla(yuzdelik(puan)) !== v) yaz<number | null>("puan", null);
    setHata(""); setDuzenle(false);
  };
  const puanKaydet = (e: FormEvent) => {
    e.preventDefault();
    const n = girdiOku(pGiris);
    if (n == null || n < 100 || n > 500) return setHata("LGS puanı 100 ile 500 arasında olmalı (ör. 432,50).");
    yaz<number | null>("puan", n);
    yaz<number | null>("yuzdelik", yuvarla(yuzdelik(n)));
    setHata(""); setDuzenle(false);
  };

  // Dilim kayıtlıysa büyük rakam üstteki bantta (BantDilimi); burada yalnızca kısa not ve değiştirme
  if (dilim != null && !duzenle) return (
    <section aria-labelledby="dilim-baslik" className="yazdirma flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-cizgi pb-4">
      <p className="min-w-0 flex-1 text-[15px] text-soluk">
        <span id="dilim-baslik" className="font-medium text-murekkep">Yön etiketleri <span className="sayi">{yuzdeYaz(dilim)}</span> dilimine göre.</span>{" "}
        Dilimin değiştiyse güncelle.
      </p>
      <button type="button" className="dugme-sade" onClick={ac}>Dilimi değiştir</button>
    </section>
  );

  return (
    <section aria-labelledby="dilim-baslik" className="yazdirma giris-anim border-b border-cizgi pb-5">
      <h2 id="dilim-baslik" className="etiket">Yüzdelik dilimin</h2>
      <p className="mt-1 text-[15px] text-soluk">Dilimini yazarsan her okulun yönünü ve listenin dengesini gösteririz. Bilgi yalnızca bu cihazda kalır.</p>
      <form onSubmit={dilimKaydet} className="mt-3 flex max-w-sm gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Yüzdelik dilim (yüzde)</span>
          <input className="giris sayi text-lg" inputMode="decimal" enterKeyHint="done" autoComplete="off" placeholder="ör. 3,45" value={dGiris}
            onChange={(e) => setDGiris(e.target.value)} aria-describedby="dilim-not" />
        </label>
        <button type="submit" className="dugme-ana">Kaydet</button>
      </form>
      <details className="mt-3 max-w-sm">
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-[15px] font-medium text-cam underline decoration-cizgi-koyu underline-offset-4">Puanını biliyorsan</summary>
        <form onSubmit={puanKaydet} className="mt-2 flex gap-2">
          <label className="min-w-0 flex-1">
            <span className="sr-only">LGS puanı</span>
            <input className="giris sayi" inputMode="decimal" enterKeyHint="done" autoComplete="off" placeholder="ör. 432,50" value={pGiris} onChange={(e) => setPGiris(e.target.value)} />
          </label>
          <button type="submit" className="dugme-sade">Dilime çevir</button>
        </form>
        <p className="mt-1 text-sm text-soluk">Puan, {EGRI_YILI} dağılımıyla yaklaşık dilime çevrilir (kaynak: {KAYNAK.yuzdelik}).</p>
      </details>
      <p aria-live="polite" className="mt-2 min-h-6 text-[15px] text-terra-koyu">{hata}</p>
      <p id="dilim-not" className="text-[15px] text-soluk">
        Dilimini ya da puanını bilmiyorsan netlerinden <Link className="font-medium text-cam underline decoration-cizgi-koyu underline-offset-4 hover:decoration-cam" href="/">hesaplayıcıyla</Link> bul.
        {duzenle && <> <button type="button" className="dugme ml-1 px-2 text-[15px]" onClick={() => setDuzenle(false)}>Vazgeç</button></>}
      </p>
    </section>
  );
}

/** Sayfa bandının sağında: adayın dilimi dev rakamla (bant her iki temada koyu çam, metin beyaz) */
export function BantDilimi() {
  const dilim = useYuzdelik(), puan = usePuan(), n = useListe().length;
  return (
    <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
      <div>
        <p className="font-mono text-xs font-medium tracking-wider text-white/80 uppercase">Yüzdelik dilimin</p>
        {dilim != null
          ? <p className="sayi giris-anim mt-1 text-5xl leading-none font-semibold text-white md:text-6xl">{yuzdeYaz(dilim)}</p>
          : <p className="mt-1.5 text-[15px] text-white/85">Henüz girilmedi; aşağıya yaz.</p>}
        {puan != null && <p className="mt-2 text-[15px] text-white/85">Kayıtlı puanın <span className="sayi text-white">{puanYaz(puan)}</span></p>}
      </div>
      <div>
        <p className="font-mono text-xs font-medium tracking-wider text-white/80 uppercase">Taslak</p>
        <p className="sayi mt-1 text-3xl leading-none font-semibold text-white">{n}<span className="text-white/80">/{TERCIH_SINIRI}</span></p>
      </div>
    </div>
  );
}

function Uyari({ children }: { children: ReactNode }) {
  return <p className="giris-anim border-l-2 border-terra-koyu py-1 pl-4 text-[15px]">{children}</p>;
}

/** Yalnızca kâğıtta: logo, tarih, dilim/puan, resmî kılavuz düzeninde numaralı tablo */
function YazdirmaBlogu({ okulList, dilim, puan, kaynak, okundu }: { okulList: { id: string; p?: Program }[]; dilim: number | null; puan: number | null; kaynak?: string; okundu?: string }) {
  const bugun = useBugun();
  const hucre = "border border-black px-1.5 py-1 align-top";
  return (
    <div className="yalniz-yazdir bg-white text-black [--color-murekkep:#000] [--color-soluk:#333] [--color-cizgi:#999] [--color-cizgi-koyu:#666]">
      <div className="flex items-end justify-between gap-4 border-b border-black pb-2">
        <BrandLogo surum="tam" zemin="acik" className="h-8 w-auto" />
        <p className="text-[10pt]">{bugun}</p>
      </div>
      <h2 className="mt-4 text-[14pt] font-bold">LGS tercih taslağı</h2>
      {/* Elle doldurulacak boş satır: ad cihazda saklanmaz, yalnız kâğıtta yazılır */}
      <p className="mt-2 text-[10pt]" data-testid="yazdir-ogrenci">Öğrenci: ______________________________</p>
      <p className="mt-1 text-[10pt]">
        Yüzdelik dilim: <span className="sayi">{dilim != null ? yuzdeYaz(dilim) : "—"}</span>
        {puan != null && <> · LGS puanı: <span className="sayi">{puanYaz(puan)}</span></>}
      </p>
      <table className="mt-3 w-full border-collapse text-[9.5pt] leading-snug">
        <thead>
          <tr className="text-left">
            <th className={hucre}>Sıra</th>
            <th className={hucre}>Kurum kodu</th>
            <th className={hucre}>Okul adı</th>
            <th className={hucre}>Tür</th>
            <th className={hucre}>İl/İlçe</th>
            <th className={`${hucre} text-right`}>Taban</th>
            <th className={`${hucre} text-right`}>≈ Dilim</th>
            <th className={`${hucre} text-right`}>Boş yer</th>
            {dilim != null && <th className={hucre}>Yön</th>}
          </tr>
        </thead>
        <tbody>
          {okulList.map(({ id, p }, i) => (
            <tr key={id} className="break-inside-avoid">
              <td className={`${hucre} sayi text-right`}>{i + 1}</td>
              <td className={`${hucre} sayi`}>{p?.kod ?? id}</td>
              <td className={hucre}>{p?.ad ?? "Bilgi bulunamadı"}</td>
              <td className={hucre}>{p ? okulAlt(p) : "—"}</td>
              <td className={hucre}>{p ? yer(p) : "—"}</td>
              <td className={`${hucre} sayi text-right`}>{puanYaz(p?.taban)}</td>
              <td className={`${hucre} sayi text-right`}>{p ? yuzdeYaz(okulDilimi(p)) : "—"}</td>
              <td className={`${hucre} sayi text-right`}>{p?.bosKontenjan ?? "—"}</td>
              {dilim != null && <td className={hucre}>{(() => { const y = p ? yon(p, dilim) : null; return y ? YONLER[y].ad : "—"; })()}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-[9.5pt]">Taslaktır, kesin değildir: yerleşme sonucunu göstermez. Resmî tercih MEB&apos;in açtığı tercih ekranından yapılır.</p>
      <p className="mt-1 text-[9pt]" data-testid="yazdir-kaynak">Kaynak belge: {kaynak ?? "MEB e-Okul"}{okundu && <> (son okuma {tarihYaz(okundu)})</>}, yayım tarihi: —. Taban: e-Okul&apos;da “emsal puan” olarak görünen, yerleştirme ve nakillerle güncellenen taban puanı; ilk yerleştirme tabanından farklı olabilir. Dilim yaklaşıktır. Yön (Çok zor · İddialı · Hedef · Güçlü ihtimal) okulun dilimi ile senin dilimin kıyasıdır, yerleşme tahmini değildir. “Boş yer” e-Okul&apos;daki güncel boş kontenjandır. Lise Yolu · liseyolu.com.tr</p>
    </div>
  );
}

/** Taşır ve odağı taşınan satırla götürür: düğme uca varıp devre dışı kalınca odak sayfaya düşmesin (klavye) */
function tasiOdakla(id: string, i: number, j: number, yon: "y" | "a") {
  tasi(i, j);
  requestAnimationFrame(() => {
    const bul = (y: "y" | "a") => document.querySelector<HTMLButtonElement>(`[data-tasi="${y}-${CSS.escape(id)}"]`);
    const hedef = bul(yon);
    (hedef && !hedef.disabled ? hedef : bul(yon === "y" ? "a" : "y"))?.focus();
  });
}

export function TercihListesi() {
  const liste = useListe(), kiyas = useKiyas(), puan = usePuan(), dilim = useYuzdelik();
  const bozuk = useBozukKayit("liste");
  const { veri, hata } = useOkulVerisi();
  const [kopyalandi, setKopyalandi] = useState(false);
  const [kopyaHata, setKopyaHata] = useState(false);
  const zaman = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (zaman.current) clearTimeout(zaman.current); }, []);
  /** Temizlenen liste: tek dokunuşla geri alınabilsin (yalnız bu oturumda, bellekte) */
  const [onceki, setOnceki] = useState<string[] | null>(null);

  const okulList = liste.map((id) => ({ id, p: veri?.harita.get(id) }));
  const bilinen = okulList.flatMap((o) => (o.p ? [o.p] : []));
  const tabanli = bilinen.filter((p) => p.taban != null);

  // Yön dağılımı (yalnızca dilim varken)
  const dagilim = bosYonSayaci();
  if (dilim != null) for (const p of bilinen) { const y = yon(p, dilim); if (y) dagilim[y]++; }
  const tabansiz = bilinen.length - tabanli.length;

  // Denge uyarıları: en az 3 bilinen okul varken
  const riskli = dilim != null && bilinen.length >= 3 && tabanli.length > 0 && tabanli.every((p) => adaydanIyi(p, dilim));
  // "Listenin çoğu Çok zor": tabanı olan okulların yarısından fazlası
  const cokZor = dilim != null && bilinen.length >= 3 && cokZorCogu(dagilim, tabanli.length);
  const tekTur = bilinen.length >= 3 && new Set(bilinen.map((p) => p.tur)).size === 1 ? TURLER[bilinen[0]!.tur].ad : null;

  const metin = [
    "LGS tercih taslağım",
    ...(dilim != null ? [`Yüzdelik dilimim: ${yuzdeYaz(dilim)}${puan != null ? ` · puanım ${puanYaz(puan)}` : ""}`] : []),
    ...okulList.map(({ id, p }, i) => p
      ? `${i + 1}. ${p.ad} (${okulAlt(p)}) – ${yer(p)} · taban ${puanYaz(p.taban)} · ≈ ${yuzdeYaz(okulDilimi(p))}`
      : `${i + 1}. ${id}`),
    "Taslaktır; resmî tercih MEB'in açtığı tercih ekranından yapılır.",
    `Listeyi aç: ${paylasimAdresi(liste)}`,
  ].join("\n");
  const paylasabilir = typeof navigator !== "undefined" && typeof navigator.share === "function";
  // Paylaşım penceresi açılamazsa (masaüstü, izin yok) sessiz kalmaz: metni kopyalar ve söyler
  const [paylasMesaj, setPaylasMesaj] = useState("");
  const paylas = () => navigator.share({ title: "LGS tercih taslağım", text: metin }).then(() => setPaylasMesaj(""), (e: unknown) => {
    if (e instanceof DOMException && e.name === "AbortError") return;
    navigator.clipboard.writeText(metin).then(() => setPaylasMesaj("Paylaşım penceresi açılamadı; liste ve bağlantısı panoya kopyalandı."),
      () => setPaylasMesaj("Paylaşım penceresi açılamadı; WhatsApp ya da Kopyala düğmesini dene."));
  });

  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(metin);
      setKopyaHata(false); setKopyalandi(true);
      if (zaman.current) clearTimeout(zaman.current);
      zaman.current = setTimeout(() => setKopyalandi(false), 2000);
    } catch { setKopyaHata(true); }
  };

  const gelen = <GelenListe harita={veri?.harita ?? null} mevcut={liste} />;
  if (!liste.length) return (
    <>
      {gelen}
      {onceki && <p role="status" data-testid="geri-al" className="mb-4 flex flex-wrap items-center gap-x-3 border-l-2 border-cam pl-4">Taslak temizlendi ({onceki.length} okul).
        <button type="button" className="dugme-sade" onClick={() => { yaz("liste", onceki); setOnceki(null); }}>Geri al</button></p>}
      {bozuk && <p role="status" data-testid="bozuk-kayit" className="mb-4 border-l border-terra-koyu pl-4">Bu cihazdaki tercih kaydı okunamadı (eski sürümden kalmış ya da bozulmuş). Boş taslakla başlıyoruz; okul ekleyince yeni kayıt oluşur.</p>}
      <div className="border border-l-4 border-cizgi border-l-cizgi-koyu bg-yuzey py-5 pr-4 pl-5">
        <h2 className="text-xl font-semibold">Taslağın henüz boş</h2>
        <p className="mt-2 text-soluk">Lise ararken beğendiğin okulları “Listeye ekle” ile buraya taşı. En fazla {TERCIH_SINIRI} okul ekleyebilirsin; liste yalnızca bu cihazda saklanır.</p>
        <Link className="dugme-ana mt-4" href="/">Lise ara</Link>
      </div>
      <div className="mt-8"><DilimAlani dilim={dilim} puan={puan} /></div>
    </>
  );

  return (
    <>
      {gelen}
      <div className="yazdirma">
        <DilimAlani dilim={dilim} puan={puan} />

        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="text-[15px] text-soluk"><span className="sayi font-semibold text-murekkep">{liste.length}/{TERCIH_SINIRI}</span> okul. En çok istediğini en üste koy; yerleştirme sırana göre yapılır.</p>
          {dilim != null && bilinen.length > 0 && (
            <p className="flex flex-wrap gap-x-3 gap-y-1 text-[15px]" aria-label="Yön dağılımı">
              {YON_SIRASI.map((y) => <span key={y} className="inline-flex items-baseline gap-1.5"><span className="sayi font-semibold">{dagilim[y]}</span><YonEtiketi y={y} /></span>)}
              {tabansiz > 0 && <span className="text-soluk"><span className="sayi">{tabansiz}</span> tabansız</span>}
            </p>
          )}
        </div>

        <p className="mt-2 text-[15px]" data-testid="yerel-hatirlatma"><b>Unutma:</b> e-Okul&apos;da önce yerel yerleştirme (adrese göre) tercihini yapman gerekir; bu taslak LGS puanıyla yapılan merkezî tercihler içindir.{" "}
          <Link className="text-cam underline underline-offset-4" href="/rehber/yerel-yerlestirme-nasil-yapilir/">Nasıl yapılır?</Link></p>

        {bilinen.length >= 3 && (riskli || cokZor || tekTur || dilim == null) && (
          <div role="status" className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3">
            {cokZor && <Uyari><span data-testid="cok-zor-uyari">Listenin çoğu <b>Çok zor</b>: {dagilim.cokzor} okulun dilimi seninkinin yarısından küçük.</span> Bu okulları istiyorsan listede tutabilirsin; ama yanlarına Hedef ve Güçlü ihtimal okullar eklemek açıkta kalma riskini azaltır.</Uyari>}
            {riskli && !cokZor && <Uyari>Listendeki okulların hepsi, senin diliminden daha iyi dilimden öğrenci almış. Bu tabanlar değişebilir; ama listenin sonuna diliminin gerisinde kalan, gerçekten gitmek isteyeceğin birkaç okul eklemek açıkta kalma riskini azaltır.</Uyari>}
            {dilim == null && <Uyari>Dilimini girersen listenin dengesini gösteririz: hangi okulların çok zor ya da iddialı, hangilerinin güçlü ihtimal olduğunu.</Uyari>}
            {tekTur && <Uyari>Listendeki okulların hepsi {tekTur}. Başka türden birkaç okul eklemek yerleşme şansını artırır.</Uyari>}
          </div>
        )}


        {hata && <p role="alert" className="mt-4 border-l border-terra-koyu pl-4">Okul bilgileri yüklenemedi; sayfayı yenile. Taslağın silinmedi.</p>}
        {bozuk && <p role="status" data-testid="bozuk-kayit" className="mt-4 border-l border-terra-koyu pl-4">Bu cihazdaki tercih kaydı okunamadı (eski sürümden kalmış ya da bozulmuş). Boş taslakla başlıyoruz; okul ekleyince yeni kayıt oluşur.</p>}
        {veri && !veri.d.tamam && <p className="mt-4 text-[15px] text-soluk">Okul verisinin okunması sürüyor ({veri.d.okundu}); bazı okulların bilgisi henüz eksik olabilir.</p>}

        {kiyas.length >= KIYAS_SINIRI && (
          <p className="mt-3 text-sm text-soluk" data-testid="kiyas-dolu">Kıyas dolu ({KIYAS_SINIRI}/{KIYAS_SINIRI}): başka bir okulu kıyaslamak için önce birini kıyastan çıkar.</p>
        )}
        <ol className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-2">
          {okulList.map(({ id, p }, i) => {
            const y = p ? yon(p, dilim) : null;
            return (
              <li key={id} className={`border border-l-4 border-cizgi bg-yuzey transition-colors duration-200 ${p ? TURLER[p.tur].serit : "border-l-cizgi-koyu"}`}>
                <div className="flex gap-3 px-3 pt-3 pb-2 sm:px-4">
                  <span className="sayi w-6 shrink-0 pt-0.5 text-right text-lg font-semibold text-soluk">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    {p ? <>
                      <p className="min-w-0 text-lg leading-snug font-semibold break-words hyphens-auto">{p.ad}</p>
                      {y && <p className="mt-1"><YonEtiketi y={y} /></p>}
                      <p className="mt-0.5 text-[15px] break-words"><span aria-hidden="true" className={`mr-1.5 inline-block size-2 rounded-full align-middle ${TURLER[p.tur].zemin}`} /><span className="font-medium">{okulAlt(p)}</span><span className="text-soluk"> · {yer(p)}</span></p>
                      <dl className="mt-2 grid grid-cols-3 gap-x-2 text-[15px]">
                        <div className="min-w-0"><dt className="etiket">Taban</dt><dd className="sayi">{puanYaz(p.taban)}</dd></div>
                        <div className="min-w-0"><dt className="etiket">Dilim</dt><dd className="sayi">{p.taban == null ? "—" : `≈ ${yuzdeYaz(okulDilimi(p))}`}</dd></div>
                        <div className="min-w-0"><dt className="etiket"><abbr title="Güncel boş kontenjan" className="no-underline">Boş yer</abbr></dt><dd className="sayi">{sayiYaz(p.bosKontenjan)}{p.bosKontenjan === 0 && <span className="block text-xs leading-tight text-soluk">{BOS_YOK}</span>}</dd></div>
                      </dl>
                      {puan != null && p.taban != null && (
                        <p className="mt-1 text-sm text-soluk">Kayıtlı puanın tabandan ≈ <span className="sayi text-murekkep">{puanYaz(Math.abs(puan - p.taban))}</span> {puan >= p.taban ? "yüksek" : "düşük"}{puan < p.taban && y === "hedef" ? ": Hedef, yani ulaşılabilir ama garanti değil." : puan < p.taban && y === "iddiali" ? ": iddialı bir tercih." : puan < p.taban && y === "cokzor" ? ": çok zor bir tercih." : ""}</p>
                      )}
                    </> : veri || hata
                      ? <p className="text-[15px]">Kodu <span className="sayi">{id}</span> olan okulun bilgisi bulunamadı{veri && !veri.d.tamam ? " (veri okuması sürüyor)" : ""}. Listeden çıkarabilirsin.</p>
                      : <div className="h-16 animate-pulse bg-krem" />}
                  </div>
                </div>
                <div className="flex items-center justify-end gap-1 border-t border-cizgi px-1 py-1">
                  {i > 1 && <button type="button" className="dugme px-0" onClick={() => tasiOdakla(id, i, 0, "y")} aria-label={`${i + 1}. tercihi en üste taşı`} title="En üste taşı"><ArrowUpToLine size={20} /></button>}
                  <button type="button" className="dugme px-0" data-tasi={`y-${id}`} disabled={i === 0} onClick={() => tasiOdakla(id, i, i - 1, "y")} aria-label={`${i + 1}. tercihi yukarı taşı`}><ArrowUp size={20} /></button>
                  <button type="button" className="dugme px-0" data-tasi={`a-${id}`} disabled={i === liste.length - 1} onClick={() => tasiOdakla(id, i, i + 1, "a")} aria-label={`${i + 1}. tercihi aşağı taşı`}><ArrowDown size={20} /></button>
                  <button type="button" className="secim disabled:opacity-45" aria-pressed={kiyas.includes(id)}
                    disabled={!kiyas.includes(id) && kiyas.length >= KIYAS_SINIRI}
                    title={!kiyas.includes(id) && kiyas.length >= KIYAS_SINIRI ? `En fazla ${KIYAS_SINIRI} okul kıyaslanabilir` : undefined} onClick={() => kiyasDegistir(id)}>
                    <Columns3 size={18} aria-hidden />{kiyas.includes(id) ? "Kıyasta" : "Kıyasla"}</button>
                  <button type="button" className="dugme px-0" onClick={() => listeDegistir(id)} aria-label={`${i + 1}. tercihi sil`}><Trash2 size={20} /></button>
                </div>
              </li>
            );
          })}
        </ol>

        {kiyas.length >= 2 && <p className="mt-4"><Link className="dugme-sade" href="/karsilastir/"><Columns3 size={18} aria-hidden /><span className="sayi">{kiyas.length}</span> okulu karşılaştır</Link></p>}

        {/* Paylaşım ve temizleme listenin altında: sayfa açılınca önce liste görünsün */}
        <div className="mt-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <button type="button" className="dugme-ana" onClick={() => window.print()}><Printer size={18} aria-hidden />Yazdır / PDF</button>
          <a className="dugme-sade" href={`https://wa.me/?text=${encodeURIComponent(metin)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden />WhatsApp</a>
          <button type="button" className="dugme-sade" onClick={kopyala}>
            {kopyalandi ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}<span aria-live="polite">{kopyalandi ? "Kopyalandı" : "Kopyala"}</span>
          </button>
          {paylasabilir && <button type="button" className="dugme-sade" onClick={paylas}><Share2 size={18} aria-hidden />Paylaş</button>}
        </div>
        <p className="mt-3"><button type="button" className="dugme -ml-4 text-terra-koyu" onClick={() => { if (window.confirm("Taslaktaki bütün okullar silinsin mi?")) { setOnceki(liste); yaz("liste", []); } }}><Trash2 size={18} aria-hidden />Taslağı temizle</button></p>
        <p className="mt-2 text-sm text-soluk" data-testid="coklu-ogrenci">Birden çok öğrenci için: listeyi Kopyala ya da Paylaş ile bağlantı olarak kaydet, sonra taslağı temizle.</p>
        <p aria-live="polite" data-testid="paylas-mesaj" className="text-[15px] text-cam empty:hidden">{paylasMesaj}</p>
        {kopyaHata && <p role="alert" className="mt-2 text-[15px] text-terra-koyu">Tarayıcın kopyalamaya izin vermedi; listeyi elle seçip kopyalayabilirsin.</p>}

        <section aria-labelledby="not-baslik" className="mt-8 border-t border-cizgi pt-4 text-[15px] text-soluk">
          <h2 id="not-baslik" className="etiket">Bilmen gerekenler</h2>
          <p className="mt-2">MEB {KAYNAK_YILI} yerleştirme raporuna göre merkezî sınavla öğrenci alan okullardan en fazla {TERCIH_SINIRI} tercih yapılır ve önce yerel yerleştirme tercihi yapmak zorunludur. Resmî tercihini MEB&apos;in açtığı tercih ekranından yap; taban puanlar nakillerle değişebilir. “Boş yer”, e-Okul’daki güncel boş kontenjandır; toplam kontenjan değildir.</p>
          <p className="mt-2">Yön etiketi bir tahmin değildir; okulun e-Okul&apos;daki güncel tabanına karşılık gelen yaklaşık dilimle seninkini kıyaslayan bir yön göstergesidir. Okul dilimleri puandan {EGRI_YILI} dağılımıyla yaklaşık hesaplanır. Sınırlar sitenin yorumudur, MEB&apos;in bir sınıflandırması değildir: “Çok zor” için okulun dilimi seninkinin yarısından küçük olmalı; bu, İddialı sınırının (0,7 kat) bir adım ötesidir (0,7 × 0,7 ≈ 0,5).</p>
          <dl className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-2">
            {YON_SIRASI.map((y) => (
              <div key={y} className="flex flex-wrap items-baseline gap-x-2">
                <dt><YonEtiketi y={y} /></dt><dd>{yonAciklama(y, dilim)}.</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <YazdirmaBlogu okulList={okulList} dilim={dilim} puan={puan} kaynak={veri?.d.kaynak} okundu={veri?.d.okundu} />
    </>
  );
}
