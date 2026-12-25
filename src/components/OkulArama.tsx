"use client";
import { okulKaynakNotu } from "@/lib/kaynakNotu";
import { LayoutGrid, Search, SlidersHorizontal, Table2, X } from "lucide-react";
import Link from "next/link";
import { Fragment, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ARAMA_ILK, ARAMA_URL, SIRALAR, anahtar, suz, suzgecSayisi, type Arama, type Siralama } from "@/lib/arama";
import { baslik, girdiOku, girdiYaz, sayiYaz, tarihYaz } from "@/lib/bicim";
import { TURLER, type Program } from "@/lib/okul";
import { useGorunum, usePuan, useYuzdelik, yaz } from "@/lib/store";
import { yuzdelik } from "@/lib/hesap";
import { bekleyenleriYaz, useAramaKisayolu, useUrlDurum } from "@/lib/urlDurum";
import { YONLER, YON_RENK, YON_SIRASI, bosYonSayaci, yon, yonAciklama, type Yon } from "@/lib/yon";
import { AdSlot } from "./AdSlot";
import { filtreAc, useFiltreAcik } from "./aramaDurumu";
import { BosDurum } from "./BosDurum";
import { Filtreler } from "./Filtreler";
import { Hesaplayici, type HesapModu } from "./Hesaplayici";
import { ilDagilimi } from "@/lib/ilDagilimi";
import { adresteSuzgecVar, oturumOku, oturumYaz, suzgecOku } from "@/lib/oturumSuzgec";
import { OkulAyrinti } from "./OkulAyrinti";
import { OkulKarti, SatirIskeleti } from "./OkulKarti";
import { OkulTablosu } from "./OkulTablosu";
import { useOkulVerisi } from "./okulYardim";
import { Pencere } from "./Pencere";
import { Sayac } from "./Sayac";

const SAYFA = 30;
/** Yerel/merkezî yerleştirme farkını anlatan rehber bölümü */
const YEREL_REHBER = "/rehber/yerel-yerlestirme-nasil-yapilir/";
/** Araya giren reklam: 6. karttan sonra, sonra her 12 kartta bir, en çok 3 (_ortak/REKLAM.md) */
const listeReklami = (i: number) => i + 1 >= 6 && (i + 1 - 6) % 12 === 0 && (i + 1 - 6) / 12 < 3;
type Cip = [string, () => void];

/** Seçili konum: "Konya · Selçuklu, Meram" (3'ten çok ilçede yalnızca sayı) */
function kapsam(d: Arama) {
  if (!d.il) return "Türkiye";
  if (!d.ilce.length) return baslik(d.il);
  return baslik(d.il) + " · " + (d.ilce.length > 3 ? d.ilce.length + " ilçe" : d.ilce.map(baslik).join(", "));
}

/** Panelin dev yüzdelik girişi: beyaz yüzey, mono rakamlar */
function DilimGirisi({ d, set }: { d: Arama; set: (p: Partial<Arama>) => void }) {
  const [metin, setMetin] = useState<string | null>(null);
  const gorunen = metin ?? girdiYaz(d.dilim);
  const n = metin == null ? d.dilim : girdiOku(metin);
  // "3," gibi yazım sürerken hata gösterme
  const hata = metin != null && metin.trim() !== "" && (!/^\s*\d+([.,]\d*)?\s*$/.test(metin) || (n != null && (n <= 0 || n > 100)));
  const degis = (s: string) => {
    setMetin(s);
    const v = girdiOku(s);
    if (s.trim() === "") set({ dilim: null, yon: [] });
    else if (v != null && v > 0 && v <= 100) set({ dilim: v });
  };
  return (
    <div className="min-w-0">
      <label htmlFor="dilim" className="acik-kontrol block rounded-md bg-white px-3 pt-2 pb-1 text-[#1f2422] ring-white ring-offset-2 ring-offset-marka focus-within:ring-2">
        <span className="font-mono text-[11px] font-medium tracking-wider text-[#5b605d] uppercase">Yüzdelik dilimin</span>
        <span className="flex items-baseline gap-1">
          <span aria-hidden className="font-mono text-2xl text-[#5b605d] md:text-3xl">%</span>
          <input id="dilim" className="min-h-12 w-full min-w-0 bg-transparent font-mono text-4xl font-semibold tracking-tight tabular-nums outline-none placeholder:text-xl placeholder:font-normal placeholder:text-[#8a8f8b] md:text-5xl md:placeholder:text-2xl"
            inputMode="decimal" enterKeyHint="done" autoComplete="off" placeholder="ör. 3,45" value={gorunen} onChange={(e) => degis(e.target.value)} onBlur={() => !hata && setMetin(null)}
            aria-invalid={hata || undefined} aria-describedby={hata ? "dilim-hata" : undefined} />
        </span>
      </label>
      {hata && <p id="dilim-hata" role="alert" className="mt-1 text-[15px] text-white">Dilim 0’dan büyük, en çok 100 olmalı (ör. 3,45).</p>}
    </div>
  );
}

/** Canlı özet şeridi: sonuç sayısı ve yön sayıları; yön düğmeleri süzgeç olarak da çalışır */
/** Sitede olmayan, yetenek sınavıyla öğrenci alan okul aramaları */
const YETENEK = /güzel\s*sanat|spor\s*lise|yetenek|müzik|resim\s*lise|gsl\b/i;

function OzetSeridi({ d, set, kume, toplam }: { d: Arama; set: (p: Partial<Arama>) => void; kume: Program[]; toplam: number }) {
  const sayac = useMemo(() => {
    const m: Record<Yon | "yok", number> = { ...bosYonSayaci(), yok: 0 };
    for (const p of kume) m[yon(p, d.dilim) ?? "yok"]++;
    return m;
  }, [kume, d.dilim]);
  return (
    <section aria-labelledby="ozet-baslik" className="border-b border-cizgi bg-yuzey">
      <div className="mx-auto max-w-6xl px-4 py-3">
        <h2 id="ozet-baslik" className="flex flex-wrap items-baseline gap-x-2 text-lg font-semibold" aria-live="polite">
          <span><Sayac n={toplam} className="text-2xl" /> program</span>
          <span className="text-[15px] font-normal text-soluk">{kapsam(d)}</span>
        </h2>
        {d.il && <p className="text-sm text-soluk" data-testid="yalniz-merkezi">Yalnız LGS puanıyla öğrenci alan okullar; adrese göre (yerel yerleştirmeyle) alan okullar burada çıkmaz.{" "}
          <Link prefetch={false} href={YEREL_REHBER} className="text-cam underline underline-offset-4">Farkı nedir?</Link></p>}
        <p className="text-sm text-soluk" data-testid="taban-emsal">Taban: e-Okul&apos;daki güncel emsal puan; nakillerle değişir, ilk yerleştirme tabanından farklı olabilir.</p>
        {d.dilim == null ? (
          <div className="mt-1 text-[15px] text-soluk">Dilimini yazınca okullar <b className="text-murekkep">Çok zor · İddialı · Hedef · Güçlü ihtimal</b> diye ayrılır.{" "}
            <details className="inline"><summary className="inline cursor-pointer font-medium text-cam underline underline-offset-4">Neden yüzdelik?</summary>
              <span className="mt-1 block">Sınavın zorluğu her yıl değiştiği için aynı puan farklı yıllarda farklı başarıyı gösterir. Yüzdelik dilim ise o yıl sınava girenler arasındaki yerini gösterir; okulları kıyaslamak için daha sağlam bir ölçüdür.</span>
            </details>
          </div>
        ) : (
          <>
            <p className="mt-1 text-sm text-soluk">Bir kutuyu seç: yalnız o okullar gösterilir.</p>
            <div role="group" aria-label="Yön göstergesi" className="mt-1.5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              {YON_SIRASI.map((y) => (
                <button key={y} aria-pressed={d.yon.includes(y)} title={yonAciklama(y, d.dilim)}
                  onClick={() => set({ yon: d.yon.includes(y) ? d.yon.filter((x) => x !== y) : [...d.yon, y] })}
                  className={`flex min-h-12 flex-col justify-center rounded-md border border-cizgi-koyu px-3 py-1 text-left transition-colors duration-150 sm:min-w-36 ${d.yon.includes(y) ? "bg-cam-acik ring-1 ring-cam" : "bg-yuzey hover:bg-cam-acik/50"}`}>
                  <span className="yon-nokta text-sm leading-tight font-semibold" style={{ "--yon": YON_RENK[y].css } as CSSProperties}>{YONLER[y].ad}</span>
                  <Sayac n={sayac[y]} className="text-xl leading-tight font-semibold" />
                </button>
              ))}
            </div>
            {toplam > 0 && sayac.hedef + sayac.guclu === 0 && (
              <p className="mt-2 border-l-2 border-terra-koyu pl-3 text-[15px]" data-testid="denge-ipucu">Bu seçimde dilimine göre Hedef ya da Güçlü ihtimal okul yok.{" "}
                {d.ilce.length > 0 && <><button type="button" className="font-medium text-cam underline underline-offset-4" onClick={() => set({ ilce: [] })}>İlçe seçimini kaldırıp ilin tamamına bak</button>{" "}ya da{" "}</>}
                yerel yerleştirme (adrese göre) seçeneklerini de düşün: <Link prefetch={false} href={YEREL_REHBER} className="text-cam underline underline-offset-4">nasıl yapılır?</Link></p>
            )}
            <details className="mt-2 text-sm text-soluk">
              <summary className="min-h-11 cursor-pointer py-2.5 font-medium text-cam">Nasıl ayırıyoruz?{sayac.yok > 0 && <span className="ml-2 font-normal text-soluk">· tabanı oluşmamış <span data-testid="tabansiz" className="sayi">{sayiYaz(sayac.yok)}</span> programın tabanı belli olmadığı için etiketi yok</span>}</summary>
              <ul className="mt-1 grid gap-1 sm:grid-cols-2 lg:grid-cols-4">
                {YON_SIRASI.map((y) => <li key={y}><b className="yon-nokta text-murekkep" style={{ "--yon": YON_RENK[y].css } as CSSProperties}>{YONLER[y].ad}:</b> {yonAciklama(y, d.dilim)}.</li>)}
              </ul>
              <p className="mt-1">Yerleşme tahmini değildir: okulun e-Okul&apos;daki güncel tabanına karşılık gelen yaklaşık dilim seninkiyle kıyaslanır. Tabanlar nakillerle ve yıldan yıla değişir. Sınırlar (özellikle “Çok zor”: okulun dilimi seninkinin yarısından küçük) sitenin yorumudur, MEB&apos;in bir sınıflandırması değildir. “Boş yer” bugün nakil için kalan yerdir; gelecek yılın kontenjanı değildir; 0 görmek, okulun gelecek yıl öğrenci almayacağı anlamına gelmez.</p>
            </details>
          </>
        )}
      </div>
    </section>
  );
}

/** "Hangi illerde?" sorusu için: sonuçların il il sayısı; dilim varsa Hedef ve Güçlü ihtimal olanlar ayrıca. İle dokununca il seçilir. */
function IlDagilimi({ liste, dilim, sec }: { liste: Program[]; dilim: number | null; sec: (il: string) => void }) {
  const iller = useMemo(() => ilDagilimi(liste, dilim), [liste, dilim]);
  // İçerik yalnız açıkken çizilir: kapalı details'teki 81 düğme DOM'u ve ölçümleri şişirmesin
  const [acik, setAcik] = useState(false);
  if (iller.length < 2) return null;
  return (
    <details data-testid="il-dagilimi" className="mb-3 border border-cizgi bg-yuzey px-3" onToggle={(e) => setAcik(e.currentTarget.open)}>
      <summary className="min-h-11 cursor-pointer py-2.5 font-medium text-cam">İllere göre <span className="font-normal text-soluk">· <span className="sayi">{iller.length}</span> il</span></summary>
      {acik && <>
      <p className="text-sm text-soluk">{dilim != null ? "İlk sayı bu sonuçlardaki program sayısı; parantezdeki, bunlardan Hedef ya da Güçlü ihtimal olanlar." : "Bu sonuçlardaki program sayısı."} İle dokununca o il seçilir.</p>
      <ul className="my-2 flex flex-wrap gap-2">
        {iller.map(([il, x]) => (
          <li key={il}><button type="button" className="secim" onClick={() => sec(il)}>{baslik(il)} <span className="sayi">{x.n}{dilim != null && ` (${x.u})`}</span></button></li>
        ))}
      </ul>
      </>}
    </details>
  );
}

/** okundu: derlemedeki veri tarihi; veri yüklenmeden de ilk ekranda tarih görünsün */
export function OkulArama({ okundu }: { okundu: string }) {
  const { veri, hata, yeniden } = useOkulVerisi();
  const [d, setD, hazir] = useUrlDurum<Arama>(ARAMA_ILK, ARAMA_URL);
  const set = (p: Partial<Arama>) => setD((x) => ({ ...x, ...p }));
  // Süzgeçler oturum içinde korunur (src/lib/oturumSuzgec.ts): adreste süzgeç yoksa sekmedeki son durum geri gelir.
  // Geri yüklenen çizimde kayıt atlanır ki varsayılan durum kaydı silmesin.
  const oturumAtla = useRef(true);
  useEffect(() => {
    if (!hazir) return;
    const s = adresteSuzgecVar(location.search) ? null : oturumOku();
    if (s) setD((x) => ({ ...suzgecOku(s), ayrinti: x.ayrinti }));
    else oturumAtla.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hazir]);
  useEffect(() => {
    if (!hazir) return;
    if (oturumAtla.current) { oturumAtla.current = false; return; }
    oturumYaz(d);
  }, [d, hazir]);
  const kayitli = useYuzdelik();
  const kayitliGorunum = useGorunum();
  const filtreAcik = useFiltreAcik();
  const aramaRef = useRef<HTMLInputElement>(null);
  useAramaKisayolu(aramaRef);
  const q = useDeferredValue(d.q);
  const [goster, setGoster] = useState(SAYFA);
  const [hesap, setHesap] = useState<HesapModu | null>(null);
  // Bildirim ekranın altında kısa süre görünür (dokunulan yerden uzaktaki satır görülmüyordu); aynı metin yeniden gelirse süre yenilenir
  const [bildirim, setBildirim] = useState<{ m: string; n: number }>({ m: "", n: 0 });
  const mesaj = bildirim.m;
  /** Adresteki hatalı değerler için kalıcı uyarı (sonuçların üstünde) */
  const [uyari, setUyari] = useState("");
  const setMesaj = (m: string) => setBildirim((b) => ({ m, n: b.n + 1 }));
  useEffect(() => {
    if (!bildirim.m) return;
    const t = setTimeout(() => setBildirim((b) => ({ ...b, m: "" })), 5000);
    return () => clearTimeout(t);
  }, [bildirim]);
  // Kayıtlı puan yalnız seçili dilimle uyuşuyorsa kartta "tabandan şu kadar yüksek/düşük" olarak gösterilir
  const kayitliPuan = usePuan();
  const puan = kayitliPuan != null && d.dilim != null && Math.abs(yuzdelik(kayitliPuan) - d.dilim) < 0.05 ? kayitliPuan : null;
  const sonuclaraGit = () => requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById("sonuc-bolum")?.scrollIntoView({ block: "start" })));

  // Adreste dilim yoksa bu cihazda kayıtlı dilimi kullan; dilim değişince kaydet (tercih listesi de kullanır)
  const ilkYukleme = useRef(true);
  useEffect(() => {
    if (!hazir) return;
    if (ilkYukleme.current) {
      ilkYukleme.current = false;
      // Adreste görünüm yoksa bu cihazda en son seçilen görünüm (varsayılan Kart değişmez)
      const ek: Partial<Arama> = {};
      if (d.dilim == null && kayitli != null) ek.dilim = kayitli;
      if (kayitliGorunum === "tablo" && !new URLSearchParams(location.search).has("gorunum")) ek.gorunum = "tablo";
      if (Object.keys(ek).length) { set(ek); if (ek.dilim != null) return; }
    }
    if (d.dilim !== kayitli) yaz<number | null>("yuzdelik", d.dilim);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hazir, d.dilim]);
  useEffect(() => () => filtreAc(false), []);

  const anahtarlar = useMemo(() => new Map(veri?.d.programlar.map((p) => [p.id, anahtar(p)]) ?? []), [veri]);
  const iller = useMemo(() => [...new Set(veri?.d.programlar.map((p) => p.il) ?? [])].sort((a, b) => a.localeCompare(b, "tr")), [veri]);
  const ilceler = useMemo(() => [...new Set((veri?.d.programlar ?? []).filter((p) => p.il === d.il).map((p) => p.ilce))].sort((a, b) => a.localeCompare(b, "tr")), [veri, d.il]);
  const ildeki = useMemo(() => (veri?.d.programlar ?? []).filter((p) => !d.il || p.il === d.il), [veri, d.il]);
  // Yön sayıları yön süzgeci uygulanmadan önceki kümeden: seçili yönün dışındakiler de görünsün
  const yonsuz = useMemo(() => (veri ? suz(veri.d.programlar, { ...d, q, yon: [] }, anahtarlar) : []), [veri, d, q, anahtarlar]);
  const sonuc = useMemo(() => (d.yon.length && d.dilim != null ? yonsuz.filter((p) => d.yon.includes(yon(p, d.dilim)!)) : yonsuz), [yonsuz, d.yon, d.dilim]);
  const dSabit = JSON.stringify({ ...d, q, ayrinti: null, gorunum: null });
  useEffect(() => setGoster(SAYFA), [dSabit]);

  // Ayrıntı: ?ayrinti=<id> ile paylaşılır. Her açılış (Benzerleri'nden geçiş dahil) geçmişe kayıt ekler:
  // geri tuşu bir önceki okula, en sonda listeye döner; "Listeye dön" / Kapat bütün ayrıntı kayıtlarını birden geri alır.
  const secili = d.ayrinti && veri ? veri.harita.get(d.ayrinti) ?? null : null;
  const derinlik = () => {
    const v = (history.state as { lgsAyrinti?: number | boolean } | null)?.lgsAyrinti;
    return typeof v === "number" ? v : v ? 1 : 0;
  };
  const ayrintiAc = (p: Program) => {
    bekleyenleriYaz();
    const u = new URLSearchParams(location.search);
    u.set("ayrinti", p.id);
    history.pushState({ lgsAyrinti: derinlik() + 1 }, "", `${location.pathname}?${u.toString().replaceAll("%2C", ",")}`);
    set({ ayrinti: p.id });
  };
  const ayrintiKapat = () => {
    const n = derinlik();
    if (n > 0) history.go(-n);
    else set({ ayrinti: null });
  };

  // Adresteki bilinmeyen değerler: il/ilçe yok sayılır, okul bulunamazsa kısa bildirim
  useEffect(() => {
    if (!veri || !hazir) return;
    if (d.il && !iller.includes(d.il)) {
      setUyari(`“${baslik(d.il)}” adında bir il bulunamadı; bütün Türkiye gösteriliyor.`);
      set({ il: null, ilce: [] });
    } else if (d.ilce.length) {
      const olan = new Set(ildeki.map((p) => p.ilce));
      if (d.ilce.some((x) => !olan.has(x))) set({ ilce: d.ilce.filter((x) => olan.has(x)) });
    }
    if (d.ayrinti && !veri.harita.has(d.ayrinti)) {
      setUyari(`Bağlantıdaki okul (${d.ayrinti}) bulunamadı; kodu değişmiş ya da program kapanmış olabilir.`);
      set({ ayrinti: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [veri, hazir, d.il, d.ilce, d.ayrinti]);

  const fs = suzgecSayisi(d);
  const temizle = () => set({ ilce: [], tur: [], dil: [], hazirlik: "hepsi", yon: [] });
  const ilSec = (v: string) => set({ il: v || null, ilce: [] });

  const cipler: Cip[] = [
    ...(d.il ? [[baslik(d.il), () => ilSec("")] as Cip] : []),
    ...d.ilce.map((x) => [baslik(x), () => set({ ilce: d.ilce.filter((y) => y !== x) })] as Cip),
    ...d.yon.map((x) => [YONLER[x].ad, () => set({ yon: d.yon.filter((y) => y !== x) })] as Cip),
    ...d.tur.map((x) => [TURLER[x].kisa, () => set({ tur: d.tur.filter((y) => y !== x) })] as Cip),
    ...d.dil.map((x) => [x, () => set({ dil: d.dil.filter((y) => y !== x) })] as Cip),
    ...(d.hazirlik !== "hepsi" ? [[d.hazirlik === "var" ? "Hazırlıklı" : "Hazırlıksız", () => set({ hazirlik: "hepsi" })] as Cip] : []),
  ];
  // Çip satırı mobilde yatay kayar: sağda gizli çip kaldıkça solma ipucu görünür
  const cipRef = useRef<HTMLDivElement>(null);
  const [cipSag, setCipSag] = useState(false);
  const cipOlc = () => { const e = cipRef.current; setCipSag(!!e && e.scrollLeft + e.clientWidth < e.scrollWidth - 4); };
  const cipAnahtari = cipler.map((c) => c[0]).join("|");
  useEffect(() => {
    cipOlc();
    window.addEventListener("resize", cipOlc);
    return () => window.removeEventListener("resize", cipOlc);
  }, [cipAnahtari]);

  // Boş sonuçta tek tıkla gevşetme: önce süzgeçler, sonra il, en son arama metni
  const gevset: [string, () => void] | null = !veri || sonuc.length ? null
    : fs ? ["Süzgeçleri gevşet", temizle]
      : d.il ? ["Tüm Türkiye'de ara", () => ilSec("")]
        : d.q ? ["Aramayı temizle", () => set({ q: "" })] : null;

  const sayfa = sonuc.slice(0, goster);
  return (
    <>
      {/* Araç paneli: marka bandının devamı */}
      <div className="bant bg-marka text-white">
        <div className="mx-auto max-w-6xl px-4 pt-3 pb-3 md:pt-7 md:pb-5">
          <h1 className="text-xl font-bold md:text-3xl">Yüzdelik dilimine göre liseler</h1>
          <p className="mt-1 font-mono text-[11px] tracking-wider text-white/80 uppercase md:text-xs">
            MEB e-Okul · son okuma {tarihYaz(veri?.d.okundu ?? okundu)}{veri && <> · <span className="tabular-nums">{sayiYaz(veri.d.programlar.length)}</span> program</>}
          </p>
          <div className={`mt-3 grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-start gap-2 md:mt-5 md:grid-cols-[20rem_16rem_1fr] md:gap-3 ${d.il ? "xl:grid-cols-[20rem_16rem_16rem_1fr]" : ""}`}>
            <DilimGirisi d={d} set={set} />
            <label className="acik-kontrol block min-w-0 rounded-md bg-white px-3 pt-2 pb-1 text-[#1f2422] ring-white ring-offset-2 ring-offset-marka focus-within:ring-2">
              <span className="font-mono text-[11px] font-medium tracking-wider text-[#5b605d] uppercase">İl</span>
              <select className="min-h-12 w-full min-w-0 bg-transparent text-lg font-semibold outline-none md:text-xl" value={d.il ?? ""} onChange={(e) => ilSec(e.target.value)}>
                <option value="">Tüm Türkiye</option>
                {iller.map((x) => <option key={x} value={x}>{baslik(x)}</option>)}
              </select>
            </label>
            {d.il && (
              <label className="acik-kontrol col-span-2 block min-w-0 rounded-md bg-white px-3 pt-2 pb-1 text-[#1f2422] ring-white ring-offset-2 ring-offset-marka focus-within:ring-2 md:col-span-1">
                <span className="font-mono text-[11px] font-medium tracking-wider text-[#5b605d] uppercase">İlçe</span>
                <select className="min-h-12 w-full min-w-0 bg-transparent text-lg font-semibold outline-none md:text-xl" value={d.ilce.length === 1 ? d.ilce[0] : d.ilce.length ? "*" : ""}
                  onChange={(e) => e.target.value !== "*" && set({ ilce: e.target.value ? [e.target.value] : [] })}>
                  <option value="">Bütün ilçeler</option>
                  {d.ilce.length > 1 && <option value="*" disabled>{d.ilce.length} ilçe seçili</option>}
                  {ilceler.map((x) => <option key={x} value={x}>{baslik(x)}</option>)}
                </select>
              </label>
            )}
            <p className={`col-span-2 text-sm text-white/85 md:self-center ${d.il ? "md:col-span-3 xl:col-span-1" : "md:col-span-1"}`}>
              <span className="hidden sm:inline">Dilimini bilmiyor musun? </span>
              <button className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4" onClick={() => setHesap("netler")}>Netlerden hesapla</button>
              <button className="ml-3 inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4" onClick={() => setHesap("puan")}>Puandan çevir</button>
            </p>
          </div>
        </div>
      </div>

      {/* Yapışkan arama ve etkin süzgeç çipleri */}
      <div className="bant sticky top-0 z-20 bg-marka pt-[env(safe-area-inset-top)] text-white">
        <div className="mx-auto max-w-6xl px-4 pb-3">
          <div className="flex gap-2">
            <label className="acik-kontrol relative min-w-0 flex-1">
              <span className="sr-only">Okul, ilçe veya kurum kodu ara (Türkçe harfsiz de yazabilirsin)</span>
              <Search aria-hidden size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#5b605d]" />
              <input ref={aramaRef} type="search" enterKeyHint="search" autoComplete="off" className={`min-h-12 w-full rounded-md bg-white [&::-webkit-search-cancel-button]:appearance-none ${d.q ? "pr-12" : "pr-3 md:pr-10"} pl-9 text-[#1f2422] outline-none placeholder:text-[#646a66] focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-marka`}
                placeholder="Okul veya ilçe ara" value={d.q} onChange={(e) => set({ q: e.target.value })} />
              {d.q ? <button className="absolute top-0.5 right-0.5 inline-flex size-11 items-center justify-center text-[#1f2422]" aria-label="Aramayı temizle" onClick={() => set({ q: "" })}><X size={18} /></button>
                : <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-sm border border-[#cfc8b9] px-1.5 font-mono text-xs text-[#5b605d] md:block">/</kbd>}
            </label>
            <button className="relative inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-md border border-white/40 text-white md:hidden" onClick={() => filtreAc()}
              aria-label={fs ? `Süzgeçler, ${fs} etkin` : "Süzgeçler"}>
              <SlidersHorizontal size={20} aria-hidden />
              {fs > 0 && <span aria-hidden className="rozet rozet-ust">{fs}</span>}
            </button>
          </div>
          {cipler.length > 0 && (
            <div className="relative -mx-4 mt-2 md:mx-0">
            <div ref={cipRef} onScroll={cipOlc} className="flex gap-2 overflow-x-auto px-4 md:flex-wrap md:px-0" role="group" aria-label="Etkin süzgeçler">
              {cipler.map(([ad, kaldir]) => (
                <button key={ad} className="giris-anim inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md border border-white/35 bg-white/10 px-3 text-[15px] font-medium text-white hover:bg-white/20" onClick={kaldir} aria-label={`${ad} süzgecini kaldır`}>
                  {ad}<X size={15} aria-hidden />
                </button>
              ))}
              <button className="inline-flex min-h-11 shrink-0 items-center px-2 text-[15px] font-semibold text-white underline underline-offset-4" onClick={() => { temizle(); ilSec(""); }}>Tümünü temizle</button>
            </div>
            {/* Kaydırma ipucu: sağda gizli çip varken kenar solar (masaüstünde satır kırılır, gerekmez) */}
            {cipSag && <span aria-hidden="true" data-testid="cip-ipucu" className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-marka to-transparent md:hidden" />}
            </div>
          )}
        </div>
      </div>

      <OzetSeridi d={d} set={set} kume={yonsuz} toplam={sonuc.length} />

      <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 pt-4 pb-10 md:grid-cols-[15rem_1fr] lg:grid-cols-[17rem_1fr] xl:grid-cols-[20rem_1fr]">
        {/* Yan reklam yalnız ≥1280 px'te, süzgeçlerin altında; süzgeç paneliyle birlikte kayar, kontrolleri örtmez */}
        <div className="sticky top-28 hidden max-h-[calc(100dvh-8rem)] overflow-y-auto pt-3 pr-1 [mask-image:linear-gradient(to_bottom,transparent,#000_0.75rem)] md:block">
          <aside aria-label="Süzgeçler">
            <Filtreler d={d} set={set} ildeki={ildeki} yonKumesi={yonsuz} />
          </aside>
          <AdSlot yer="yan" className="hidden xl:block" />
        </div>

        <section id="sonuc-bolum" aria-labelledby="sonuc-baslik" className="min-w-0 scroll-mt-32">
          <div className="flex items-center justify-between gap-2 border-b-2 border-murekkep pb-2">
            <h2 id="sonuc-baslik" className="sr-only">Sonuçlar</h2>
            <div role="group" aria-label="Görünüm" className="inline-flex border border-cizgi-koyu">
              {([["kart", "Kart", LayoutGrid], ["tablo", "Tablo", Table2]] as const).map(([g, ad, Ikon]) => (
                <button key={g} aria-pressed={d.gorunum === g} onClick={() => { set({ gorunum: g }); yaz("gorunum", g); }}
                  title={g === "tablo" ? "Daha çok okulu bir bakışta gör; seçimin bu cihazda hatırlanır" : "Okulları kart olarak gör; seçimin bu cihazda hatırlanır"}
                  className={`inline-flex min-h-11 items-center gap-1.5 px-2.5 text-[15px] font-semibold transition-colors sm:px-3 duration-150 ${d.gorunum === g ? "bg-marka text-white" : "bg-yuzey text-murekkep hover:bg-cam-acik"}`}>
                  <Ikon size={16} aria-hidden />{ad}
                </button>
              ))}
            </div>
            <label className="min-w-0">
              <span className="sr-only">Sıralama</span>
              <select className="min-h-11 w-full max-w-full bg-transparent text-right text-base font-medium sm:w-auto" value={d.sira} onChange={(e) => set({ sira: e.target.value as Siralama })}>
                {SIRALAR.map(([k, ad]) => <option key={k} value={k}>{ad}</option>)}
              </select>
            </label>
          </div>
          <p aria-live="polite" data-testid="bildirim" className={mesaj ? "pointer-events-none fixed inset-x-4 bottom-[calc(4.25rem+env(safe-area-inset-bottom)+0.75rem)] z-30 mx-auto max-w-md rounded-md bg-murekkep px-4 py-3 text-[15px] text-white shadow-lg md:bottom-6" : "sr-only"}>{mesaj}</p>
          <p role="status" className="min-h-2 py-1 text-[15px] text-cam empty:py-0">{uyari}</p>
          {veri && !d.il && sonuc.length > 0 && <IlDagilimi liste={sonuc} dilim={d.dilim} sec={ilSec} />}

          {hata ? (
            <BosDurum cumle="Okul listesi yüklenemedi. Bağlantını kontrol edip yeniden dene." eylem={yeniden} eylemAd="Yeniden dene" />
          ) : !veri ? (
            <ul className="grid gap-px border border-cizgi bg-cizgi sm:grid-cols-2">{Array.from({ length: 4 }, (_, i) => <SatirIskeleti key={i} />)}</ul>
          ) : !sonuc.length ? (
            <BosDurum cumle={d.q.trim() ? `“${d.q.trim()}” aramasına${d.il ? ` ${baslik(d.il)} içinde` : ""} uyan okul yok. ${YETENEK.test(d.q) ? "Güzel sanatlar ve spor liseleri yetenek sınavıyla öğrenci alır; bu sitede yer almaz." : "Yazımı kontrol et ya da daha kısa bir sözcük dene."}` : "Bu seçimlere uyan okul yok."} eylem={gevset?.[1]} eylemAd={gevset?.[0]}
              ek={d.yon.length ? <button className="dugme-sade" onClick={() => set({ yon: [] })}>Yön süzgecini kaldır</button> : undefined}
              not={d.q.trim() && YETENEK.test(d.q) ? <Link prefetch={false} href="/rehber/lise-turleri/#yetenek-sinaviyla-ogrenci-alan-okullar" className="inline-flex min-h-11 items-center font-medium text-cam underline underline-offset-4">Yetenek sınavıyla öğrenci alan okullar</Link>
                : d.q.trim() ? <>Burada yalnız LGS puanıyla (merkezî sınavla) öğrenci alan okullar var. Sınavsız, yerel yerleştirmeyle (adrese göre) öğrenci alan okullar bu listede çıkmaz.{" "}
                <Link prefetch={false} href={YEREL_REHBER} className="inline-flex min-h-11 items-center font-medium text-cam underline underline-offset-4">Yerel ve merkezî yerleştirme farkı</Link></> : undefined} />
          ) : (
            <>
              {d.gorunum === "tablo" ? (
                <OkulTablosu liste={sayfa} sira={d.sira} sirala={(s) => set({ sira: s })} ac={ayrintiAc} dilim={d.dilim} bildir={setMesaj} />
              ) : (
                <ul id="sonuclar" className="grid gap-px border border-cizgi bg-cizgi sm:grid-cols-2">
                  {sayfa.map((p, i) => (
                    <Fragment key={p.id}>
                      <OkulKarti p={p} y={yon(p, d.dilim)} aday={d.dilim} puan={puan} ac={() => ayrintiAc(p)} bildir={setMesaj} />
                      {listeReklami(i) && <AdSlot yer="liste" />}
                    </Fragment>
                  ))}
                </ul>
              )}
              {goster < sonuc.length && (
                <button className="dugme-sade mt-4 w-full" onClick={() => setGoster((g) => g + SAYFA)}>
                  Daha fazla göster <span className="sayi text-soluk">({sayiYaz(sonuc.length - goster)} kaldı)</span>
                </button>
              )}
              <AdSlot yer="sonuc" />
            </>
          )}
          {/* Bildirim açıkken son satırlar bildirimin üstüne kaydırılabilsin */}
          {mesaj && <div aria-hidden="true" className="h-24 md:h-20" />}
          {veri && <p className="mt-6 text-sm text-soluk">{okulKaynakNotu(veri.d.kaynak, veri.d.okundu)} “Boş yer” e-Okul&apos;daki güncel boş kontenjandır, toplam kontenjan değildir. Dilimler tabandan yaklaşık hesaplanır. Pansiyon bilgisi bu kaynakta yok. Listede yalnız merkezî sınavla öğrenci alan okullar var; yerel yerleştirmeyle (adrese göre) öğrenci alan okullar burada çıkmaz: <Link prefetch={false} href={YEREL_REHBER} className="text-cam underline underline-offset-4">farkı nedir?</Link>{!veri.d.tamam && " Veri okuması sürüyor; bazı okullar eksik olabilir."}</p>}
        </section>
      </div>

      {filtreAcik && (
        <Pencere baslik="Süzgeçler" kapat={() => filtreAc(false)} alt={<>
          <button className="dugme-sade" onClick={() => { temizle(); ilSec(""); }} disabled={!fs && !d.il}>Temizle</button>
          <button className="dugme-ana flex-1" onClick={() => { filtreAc(false); sonuclaraGit(); }}><span className="sayi">{sayiYaz(sonuc.length)}</span> sonucu göster</button>
        </>}>
          <label className="mb-4 block">
            <span className="etiket">İl</span>
            <select className="giris mt-1 font-medium" value={d.il ?? ""} onChange={(e) => ilSec(e.target.value)}>
              <option value="">Tüm Türkiye</option>
              {iller.map((x) => <option key={x} value={x}>{baslik(x)}</option>)}
            </select>
          </label>
          <Filtreler d={d} set={set} ildeki={ildeki} yonKumesi={yonsuz} />
        </Pencere>
      )}
      {hesap && (
        <Pencere baslik="Yüzdelik dilimini hesapla" kapat={() => setHesap(null)}>
          <Hesaplayici ilkMod={hesap} kullan={(dilim, puan) => { set({ dilim }); yaz<number | null>("puan", puan); setHesap(null); }} />
        </Pencere>
      )}
      {secili && veri && <OkulAyrinti p={secili} veri={veri.d} dilim={d.dilim} kapat={ayrintiKapat} sec={ayrintiAc} bildir={setMesaj} />}
    </>
  );
}
