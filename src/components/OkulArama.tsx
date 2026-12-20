"use client";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ARAMA_ILK, ARAMA_URL, SIRALAR, anahtar, suz, suzgecSayisi, type Arama, type Siralama } from "@/lib/arama";
import { baslik, girdiOku, girdiYaz, sayiYaz, tarihYaz } from "@/lib/bicim";
import { TURLER, type Program } from "@/lib/okul";
import { useYuzdelik, yaz } from "@/lib/store";
import { useAramaKisayolu, useUrlDurum } from "@/lib/urlDurum";
import { YONLER, YON_SIRASI, yon, type Yon } from "@/lib/yon";
import { AdSlot } from "./AdSlot";
import { filtreAc, useFiltreAcik } from "./aramaDurumu";
import { Filtreler } from "./Filtreler";
import { Hesaplayici, type HesapModu } from "./Hesaplayici";
import { OkulAyrinti } from "./OkulAyrinti";
import { OkulKarti, SatirIskeleti } from "./OkulKarti";
import { useOkulVerisi } from "./okulYardim";
import { Pencere } from "./Pencere";

const SAYFA = 30;

/** Panel başlığı için seçili konum: "Konya · Selçuklu, Meram" (3'ten çok ilçede yalnızca sayı) */
function kapsam(d: Arama) {
  if (!d.il) return "Türkiye";
  if (!d.ilce.length) return baslik(d.il);
  return baslik(d.il) + " · " + (d.ilce.length > 3 ? d.ilce.length + " ilçe" : d.ilce.map(baslik).join(", "));
}

/** Yüzdelik girişi ve yön göstergesi. kume: yön süzgeci dışındaki tüm süzgeçler uygulanmış sonuç (sayılar listedekiyle aynı) */
function DilimPaneli({ d, set, kume, hesapAc }: {
  d: Arama; set: (p: Partial<Arama>) => void; kume: Program[]; hesapAc: (m: HesapModu) => void;
}) {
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
  const sayac = useMemo(() => {
    const m: Record<Yon | "yok", number> = { iddiali: 0, hedef: 0, guclu: 0, yok: 0 };
    for (const p of kume) m[yon(p, d.dilim) ?? "yok"]++;
    return m;
  }, [kume, d.dilim]);

  return (
    <section aria-labelledby="dilim-baslik" className="grid gap-x-10 gap-y-4 border-y border-cizgi py-5 md:grid-cols-[minmax(0,19rem)_1fr]">
      <div>
        <label htmlFor="dilim" id="dilim-baslik" className="etiket">Yüzdelik dilimin</label>
        <div className="mt-1 flex items-baseline gap-1 border-b-2 border-murekkep focus-within:border-cam">
          <span aria-hidden className="text-3xl font-medium text-soluk">%</span>
          <input id="dilim" className="min-h-14 tabular-nums tracking-tight w-full min-w-0 bg-transparent text-4xl font-semibold outline-none placeholder:text-cizgi-koyu"
            inputMode="decimal" placeholder="3,45" value={gorunen} onChange={(e) => degis(e.target.value)} onBlur={() => !hata && setMetin(null)}
            aria-describedby="dilim-not" aria-invalid={hata || undefined} />
        </div>
        {hata && <p role="alert" className="mt-1 text-[15px] text-terra-koyu">0 ile 100 arasında bir dilim yaz (ör. 3,45).</p>}
        <p id="dilim-not" className="mt-3 text-[15px] text-soluk">Bilmiyor musun?</p>
        <div className="mt-1 flex flex-wrap gap-2">
          <button className="dugme-sade px-3 text-[15px]" onClick={() => hesapAc("net")}>Netlerden hesapla</button>
          <button className="dugme-sade px-3 text-[15px]" onClick={() => hesapAc("puan")}>Puandan çevir</button>
        </div>
      </div>
      {d.dilim == null ? (
        <div className="text-[15px] md:pt-5">
          <p><b>Neden puan değil de yüzdelik dilim?</b> Sınavın zorluğu her yıl değiştiği için aynı puan farklı yıllarda farklı başarıyı gösterir. Yüzdelik dilim ise o yıl sınava girenler arasındaki yerini gösterir; okulları kıyaslamak için daha sağlam bir ölçüdür.</p>
          <p className="mt-2 text-soluk">Dilimini girince okullar senin için “İddialı / Hedef / Güçlü ihtimal” diye ayrılır.</p>
        </div>
      ) : (
        <div>
          <p className="etiket">Yön göstergesi · {kapsam(d)}</p>
          <ul className="mt-1 grid border-t border-cizgi sm:grid-cols-3 sm:border-t-0">
            {YON_SIRASI.map((y) => (
              <li key={y} className="border-b border-cizgi sm:border-b-0 sm:border-l sm:first:border-l-0 sm:pl-4 sm:first:pl-0">
                <button className="block min-h-11 w-full py-2 text-left" aria-pressed={d.yon.includes(y)}
                  onClick={() => set({ yon: d.yon.includes(y) ? d.yon.filter((x) => x !== y) : [...d.yon, y] })}>
                  <span className={`font-semibold ${d.yon.includes(y) ? "text-cam underline underline-offset-4" : ""}`}>{YONLER[y].ad} <span className="sayi font-normal text-soluk">{sayiYaz(sayac[y])}</span></span>
                  <span className="block text-sm text-soluk">{YONLER[y].aciklama}.</span>
                </button>
              </li>
            ))}
          </ul>
          {sayac.yok > 0 && <p className="mt-1 text-sm text-soluk">Tabanı oluşmamış <span data-testid="tabansiz" className="sayi">{sayiYaz(sayac.yok)}</span> program yön almaz.</p>}
          <p className="mt-2 text-sm text-soluk">Bu bir yerleşme tahmini değildir: okulun geçmiş tabanına karşılık gelen yaklaşık dilim seninkiyle kıyaslanır. Tabanlar nakillerle ve yıldan yıla değişir.</p>
        </div>
      )}
    </section>
  );
}

export function OkulArama() {
  const { veri, hata, yeniden } = useOkulVerisi();
  const [d, setD, hazir] = useUrlDurum<Arama>(ARAMA_ILK, ARAMA_URL);
  const set = (p: Partial<Arama>) => setD((x) => ({ ...x, ...p }));
  const kayitli = useYuzdelik();
  const filtreAcik = useFiltreAcik();
  const aramaRef = useRef<HTMLInputElement>(null);
  useAramaKisayolu(aramaRef);
  const q = useDeferredValue(d.q);
  const [goster, setGoster] = useState(SAYFA);
  const [secili, setSecili] = useState<Program | null>(null);
  const [hesap, setHesap] = useState<HesapModu | null>(null);
  const [mesaj, setMesaj] = useState("");

  // Adreste dilim yoksa bu cihazda kayıtlı dilimi kullan; dilim değişince kaydet (tercih listesi de kullanır)
  const ilkYukleme = useRef(true);
  useEffect(() => {
    if (!hazir) return;
    if (ilkYukleme.current) { ilkYukleme.current = false; if (d.dilim == null && kayitli != null) { set({ dilim: kayitli }); return; } }
    if (d.dilim !== kayitli) yaz<number | null>("yuzdelik", d.dilim);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hazir, d.dilim]);
  useEffect(() => () => filtreAc(false), []);

  const anahtarlar = useMemo(() => new Map(veri?.d.programlar.map((p) => [p.id, anahtar(p)]) ?? []), [veri]);
  const iller = useMemo(() => [...new Set(veri?.d.programlar.map((p) => p.il) ?? [])].sort((a, b) => a.localeCompare(b, "tr")), [veri]);
  const ildeki = useMemo(() => (veri?.d.programlar ?? []).filter((p) => !d.il || p.il === d.il), [veri, d.il]);
  // Yön sayıları yön süzgeci uygulanmadan önceki kümeden: seçili yönün dışındakiler de görünsün
  const yonsuz = useMemo(() => (veri ? suz(veri.d.programlar, { ...d, q, yon: [] }, anahtarlar) : []), [veri, d, q, anahtarlar]);
  const sonuc = useMemo(() => (d.yon.length && d.dilim != null ? yonsuz.filter((p) => d.yon.includes(yon(p, d.dilim)!)) : yonsuz), [yonsuz, d.yon, d.dilim]);
  const dSabit = JSON.stringify({ ...d, q });
  useEffect(() => setGoster(SAYFA), [dSabit]);

  const fs = suzgecSayisi(d);
  const temizle = () => set({ ilce: [], tur: [], dil: [], hazirlik: "hepsi", yon: [] });
  const ilSec = (v: string) => set({ il: v || null, ilce: [] });

  // Etkin süzgeç çipleri: her biri tek dokunuşla kaldırılır
  const cipler: [string, () => void][] = [
    ...(d.il ? [[baslik(d.il), () => ilSec("")] as [string, () => void]] : []),
    ...d.ilce.map((x) => [baslik(x), () => set({ ilce: d.ilce.filter((y) => y !== x) })] as [string, () => void]),
    ...d.yon.map((x) => [YONLER[x].ad, () => set({ yon: d.yon.filter((y) => y !== x) })] as [string, () => void]),
    ...d.tur.map((x) => [TURLER[x].kisa, () => set({ tur: d.tur.filter((y) => y !== x) })] as [string, () => void]),
    ...d.dil.map((x) => [x, () => set({ dil: d.dil.filter((y) => y !== x) })] as [string, () => void]),
    ...(d.hazirlik !== "hepsi" ? [[d.hazirlik === "var" ? "Hazırlıklı" : "Hazırlıksız", () => set({ hazirlik: "hepsi" })] as [string, () => void]] : []),
  ];

  const oneriler: [string, () => void][] = [];
  if (veri && !sonuc.length) {
    if (d.q) oneriler.push([`“${d.q}” aramasını temizle`, () => set({ q: "" })]);
    if (d.yon.length) oneriler.push(["Yön süzgecini kaldır", () => set({ yon: [] })]);
    if (d.ilce.length) oneriler.push(["İlçe seçimini kaldır", () => set({ ilce: [] })]);
    if (fs) oneriler.push(["Tüm süzgeçleri temizle", temizle]);
    if (d.il) oneriler.push(["Tüm Türkiye'de ara", () => ilSec("")]);
  }

  return (
    <div>
      <p className="etiket mb-4">
        {veri ? <>MEB e-Okul taban puanları · <span className="sayi">{sayiYaz(veri.d.programlar.length)}</span> program · {tarihYaz(veri.d.okundu)}</> : "MEB e-Okul taban puanları"}
      </p>
      <DilimPaneli d={d} set={set} kume={yonsuz} hesapAc={setHesap} />

      {/* Yapışkan arama çubuğu ve etkin süzgeç çipleri */}
      <div className="sticky top-0 z-20 -mx-4 border-b border-cizgi bg-krem px-4 pt-3 pb-2 md:static md:mx-0 md:border-0 md:px-0 md:pt-5">
        <div className="flex gap-2">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Okul adı, ilçe veya kurum kodu ara</span>
            <Search aria-hidden size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-soluk" />
            <input ref={aramaRef} type="search" className="giris pr-10 pl-9" placeholder="Okul, ilçe veya kurum kodu" value={d.q} onChange={(e) => set({ q: e.target.value })} />
            {d.q ? <button className="dugme absolute top-0.5 right-0.5 px-0" aria-label="Aramayı temizle" onClick={() => set({ q: "" })}><X size={18} /></button>
              : <kbd className="sayi pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-sm border border-cizgi-koyu px-1.5 text-xs text-soluk md:block">/</kbd>}
          </label>
          <label className="hidden w-52 md:block">
            <span className="sr-only">İl</span>
            <select className="giris font-medium" value={d.il ?? ""} onChange={(e) => ilSec(e.target.value)}>
              <option value="">Tüm Türkiye</option>
              {iller.map((x) => <option key={x} value={x}>{baslik(x)}</option>)}
            </select>
          </label>
          <button className="dugme-sade relative shrink-0 px-3 md:hidden" onClick={() => filtreAc()} aria-label={fs || d.il ? `Konum ve süzgeçler, ${fs + (d.il ? 1 : 0)} etkin` : "Konum ve süzgeçler"}>
            <SlidersHorizontal size={18} aria-hidden />
            {fs + (d.il ? 1 : 0) > 0 && <span aria-hidden className="rozet rozet-ust">{fs + (d.il ? 1 : 0)}</span>}
          </button>
        </div>
        {cipler.length > 0 && (
          <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Etkin süzgeçler">
            {cipler.map(([ad, kaldir]) => (
              <button key={ad} className="secim min-h-10 border-cam bg-cam-acik text-cam-koyu" onClick={kaldir} aria-label={`${ad} süzgecini kaldır`}>
                {ad}<X size={15} aria-hidden />
              </button>
            ))}
            {cipler.length > 1 && <button className="dugme min-h-10 shrink-0 px-2 text-[15px] text-cam underline underline-offset-4" onClick={() => { temizle(); ilSec(""); }}>Temizle</button>}
          </div>
        )}
      </div>

      <div className="mt-4 grid items-start gap-8 md:grid-cols-[15rem_1fr] lg:grid-cols-[17rem_1fr]">
        <aside aria-label="Süzgeçler" className="hidden md:block">
          <Filtreler d={d} set={set} ildeki={ildeki} yonKumesi={yonsuz} />
        </aside>

        <section aria-labelledby="sonuc-baslik" className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-murekkep pb-2">
            <h2 id="sonuc-baslik" aria-live="polite" className="text-lg font-semibold">
              {veri ? <><span className="sayi">{sayiYaz(sonuc.length)}</span> program</> : "Okullar yükleniyor…"}
              {d.il && <span className="font-normal text-soluk"> · {baslik(d.il)}</span>}
            </h2>
            <label className="min-w-0">
              <span className="sr-only">Sıralama</span>
              <select className="min-h-11 max-w-full bg-transparent text-[15px] font-medium" value={d.sira} onChange={(e) => set({ sira: e.target.value as Siralama })}>
                {SIRALAR.map(([k, ad]) => <option key={k} value={k}>{ad}</option>)}
              </select>
            </label>
          </div>
          <p aria-live="polite" className="min-h-6 py-1 text-[15px] text-cam">{mesaj}</p>

          {hata ? (
            <div role="alert" className="border-l-2 border-terra-koyu pl-4"><p>Okul listesi yüklenemedi. Bağlantını kontrol edip yeniden dene.</p>
              <button className="dugme-ana mt-3" onClick={yeniden}>Yeniden dene</button></div>
          ) : !veri ? (
            <ul className="border border-cizgi">{Array.from({ length: 5 }, (_, i) => <SatirIskeleti key={i} />)}</ul>
          ) : !sonuc.length ? (
            <div className="border-l-2 border-cizgi-koyu py-2 pl-4">
              <h3 className="font-semibold">Bu seçimlerle okul bulunamadı</h3>
              <p className="mt-1 text-soluk">Şunlardan birini deneyebilirsin:</p>
              <div className="mt-3 flex flex-wrap gap-2">{oneriler.map(([ad, f]) => <button key={ad} className="dugme-sade" onClick={f}>{ad}</button>)}</div>
            </div>
          ) : (
            <>
              <ul id="sonuclar" className="border border-cizgi">
                {sonuc.slice(0, goster).map((p) => (
                  <OkulKarti key={p.id} p={p} y={yon(p, d.dilim)} ac={() => setSecili(p)} bildir={setMesaj} />
                ))}
              </ul>
              {goster < sonuc.length && (
                <button className="dugme-sade mt-4 w-full" onClick={() => setGoster((g) => g + SAYFA)}>
                  Daha fazla göster <span className="sayi text-soluk">({sayiYaz(sonuc.length - goster)} kaldı)</span>
                </button>
              )}
              <AdSlot className="mt-8" />
            </>
          )}
          {veri && <p className="mt-6 text-sm text-soluk">Kaynak: {veri.d.kaynak}. “Boş yer” e-Okul&apos;daki güncel boş kontenjandır, toplam kontenjan değildir. Dilimler tabandan yaklaşık hesaplanır. Pansiyon bilgisi bu kaynakta yok.{!veri.d.tamam && " Veri okuması sürüyor; bazı okullar eksik olabilir."}</p>}
        </section>
      </div>

      {filtreAcik && (
        <Pencere baslik="Konum ve süzgeçler" kapat={() => filtreAc(false)} alt={<>
          <button className="dugme-sade" onClick={() => { temizle(); ilSec(""); }} disabled={!fs && !d.il}>Temizle</button>
          <button className="dugme-ana flex-1" onClick={() => filtreAc(false)}><span className="sayi">{sayiYaz(sonuc.length)}</span> sonucu göster</button>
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
      {secili && veri && <OkulAyrinti p={secili} veri={veri.d} dilim={d.dilim} kapat={() => setSecili(null)} sec={setSecili} bildir={setMesaj} />}
    </div>
  );
}
