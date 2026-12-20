"use client";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { yuzdelik } from "@/lib/hesap";
import { baslik, puanYaz, sade, type Program } from "@/lib/okul";
import { useIl, usePuan, useYuzdelik, yaz } from "@/lib/store";
import { AdSlot } from "./AdSlot";
import { aramaGuncelle, filtreAc, filtreSayisi, filtreleriTemizle, useArama, type Siralama } from "./aramaDurumu";
import { Filtreler } from "./Filtreler";
import { OkulAyrinti } from "./OkulAyrinti";
import { KartIskeleti, OkulKarti } from "./OkulKarti";
import { aralikta, onerilenAralik, useOkulVerisi } from "./okulYardim";
import { Pencere } from "./Pencere";

const SAYFA = 24;
const SIRALAR: [Siralama, string][] = [["taban-azalan", "Taban: yüksekten düşüğe"], ["taban-artan", "Taban: düşükten yükseğe"], ["kontenjan", "Boş kontenjan çok olan"], ["ad", "Okul adı (A–Z)"]];
const tr = (n: number) => n.toLocaleString("tr-TR", { maximumFractionDigits: 2 });
const sayi = (s: string) => (/^\s*\d+([.,]\d+)?\s*$/.test(s) ? Number(s.trim().replace(",", ".")) : null);

/** Yüzdelik (ya da puan) girişi: değeri kalıcı kaydeder ve önerilen aralığı gösterir */
function DilimKutusu() {
  const dilim = useYuzdelik(), puan = usePuan(), d = useArama();
  const [mod, setMod] = useState<"yuzde" | "puan">("yuzde");
  const [metin, setMetin] = useState<string | null>(null);
  const gorunen = metin ?? (mod === "yuzde" ? (dilim != null ? tr(dilim) : "") : puan != null ? tr(puan) : "");
  const n = metin == null ? null : sayi(metin);
  const hata = metin != null && metin.trim() !== "" && (n == null || (mod === "yuzde" ? n <= 0 || n > 100 : n < 100 || n > 500));
  const degis = (s: string) => {
    setMetin(s);
    const v = sayi(s);
    if (s.trim() === "") { yaz<number | null>("yuzdelik", null); yaz<number | null>("puan", null); aramaGuncelle({ aralik: false }); return; }
    if (v == null) return;
    if (mod === "yuzde" && v > 0 && v <= 100) { yaz<number | null>("yuzdelik", v); yaz<number | null>("puan", null); }
    if (mod === "puan" && v >= 100 && v <= 500) { yaz<number | null>("puan", v); yaz<number | null>("yuzdelik", Math.round(yuzdelik(v) * 100) / 100); }
  };
  const a = dilim != null ? onerilenAralik(dilim) : null;
  return (
    <section aria-labelledby="dilim-baslik" className="kutu">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="dilim-baslik" className="font-baslik text-lg font-semibold">Yüzdelik dilimin kaç?</h2>
        <div role="group" aria-label="Giriş türü" className="flex gap-1">
          {([["yuzde", "Yüzdelik"], ["puan", "Puan"]] as const).map(([m, ad]) => (
            <button key={m} className="secim" aria-pressed={mod === m} onClick={() => { setMod(m); setMetin(null); }}>{ad}</button>
          ))}
        </div>
      </div>
      <label className="mt-3 block">
        <span className="sr-only">{mod === "yuzde" ? "Genel yüzdelik dilim (%)" : "LGS puanı (100–500)"}</span>
        <span className="relative block">
          {mod === "yuzde" && <span aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-semibold text-soluk">%</span>}
          <input className={`giris text-lg font-semibold tabular-nums ${mod === "yuzde" ? "pl-8" : ""}`} inputMode="decimal"
            placeholder={mod === "yuzde" ? "3,45" : "432,50"} value={gorunen} onChange={(e) => degis(e.target.value)} />
        </span>
      </label>
      {hata && <p role="alert" className="mt-1 text-[15px] text-gunes">{mod === "yuzde" ? "0 ile 100 arasında bir yüzdelik yaz (ör. 3,45)." : "100 ile 500 arasında bir puan yaz."}</p>}
      {a ? (
        <div className="mt-3 rounded-xl bg-teal-acik p-3">
          <p className="text-[15px]">Önerilen aralık: tabanı yaklaşık <b>%{tr(a.iddiali)}</b> ile <b>%{tr(a.rahat)}</b> dilimine denk gelen okullar
            (<span className="tabular-nums">{puanYaz(a.puanAlt)} – {puanYaz(a.puanUst)}</span> puan).</p>
          <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
            <input type="checkbox" className="size-5 accent-teal-koyu" checked={d.aralik} onChange={(e) => aramaGuncelle({ aralik: e.target.checked })} />
            Yalnızca bu aralıktaki okulları göster
          </label>
          <p className="text-sm text-soluk">Rehber niteliğindedir: dilimin biraz üstünden (iddialı) biraz altına (rahat) uzanır. Taban puanlar nakillerle değişir.</p>
        </div>
      ) : (
        <p className="mt-2 text-[15px] text-soluk">Girmek zorunda değilsin. Bilmiyorsan <Link className="font-medium text-teal-koyu underline underline-offset-4" href="/">hesaplayıcıdan</Link> yaklaşık dilimini bul.</p>
      )}
      <p className="mt-3 border-t border-cizgi pt-3 text-[15px]"><b>Neden puan yerine yüzdelik dilim?</b> Sınavın zorluğu her yıl değiştiği için aynı puan farklı yıllarda farklı başarıyı gösterir. Yüzdelik dilim ise o yıl sınava girenler arasındaki yerini gösterir; okulları yıllar arasında kıyaslamak için daha sağlam bir ölçüdür.</p>
    </section>
  );
}

export function OkulArama() {
  const { veri, hata, yeniden } = useOkulVerisi();
  const d = useArama(), il = useIl(), dilim = useYuzdelik();
  const q = useDeferredValue(d.q);
  const [goster, setGoster] = useState(SAYFA);
  const [secili, setSecili] = useState<Program | null>(null);
  const [mesaj, setMesaj] = useState("");

  // Adres parametreleri: ?filtre=1 alt sayfayı açar, ?il=ANKARA ili seçer, ?q= arar
  useEffect(() => {
    const u = new URLSearchParams(location.search);
    if (u.get("filtre") === "1") filtreAc();
    const ilP = u.get("il"); if (ilP) yaz<string | null>("il", ilP.toLocaleUpperCase("tr"));
    const qP = u.get("q"); if (qP) aramaGuncelle({ q: qP });
    return () => filtreAc(false);
  }, []);

  const anahtar = useMemo(() => new Map(veri?.d.programlar.map((p) => [p.id, sade(`${p.ad} ${p.ilce} ${p.il} ${p.kod}`)]) ?? []), [veri]);
  const iller = useMemo(() => [...new Set(veri?.d.programlar.map((p) => p.il) ?? [])].sort((a, b) => a.localeCompare(b, "tr")), [veri]);
  const ildeki = useMemo(() => (veri?.d.programlar ?? []).filter((p) => !il || p.il === il), [veri, il]);
  const aralik = dilim != null ? onerilenAralik(dilim) : null;

  const sonuc = useMemo(() => {
    const terimler = sade(q).split(" ").filter(Boolean);
    const l = ildeki.filter((p) =>
      (!d.ilceler.length || d.ilceler.includes(p.ilce)) &&
      (!d.turler.length || d.turler.includes(p.tur)) &&
      (!d.diller.length || (p.dil != null && d.diller.includes(p.dil))) &&
      (d.hazirlik === "hepsi" || p.hazirlik === (d.hazirlik === "var")) &&
      (!d.aralik || !aralik || aralikta(p, aralik)) &&
      terimler.every((t) => anahtar.get(p.id)!.includes(t)));
    const taban = (p: Program, yon: 1 | -1) => (p.taban == null ? Infinity : yon * p.taban);
    return l.sort((a, b) =>
      d.sirala === "ad" ? a.ad.localeCompare(b.ad, "tr")
        : d.sirala === "kontenjan" ? (b.bosKontenjan ?? -1) - (a.bosKontenjan ?? -1)
          : d.sirala === "taban-artan" ? taban(a, 1) - taban(b, 1) : taban(a, -1) - taban(b, -1));
  }, [ildeki, d, q, anahtar, aralik]);

  useEffect(() => setGoster(SAYFA), [d.q, d.ilceler, d.turler, d.diller, d.hazirlik, d.aralik, d.sirala, il]);
  const fs = filtreSayisi(d);
  const ilSec = (v: string) => { yaz<string | null>("il", v || null); aramaGuncelle({ ilceler: [] }); };

  // Boş sonuç için öneriler: hangi kısıt kaldırılırsa sonuç çıkacağını söyler
  const oneriler: [string, () => void][] = [];
  if (!sonuc.length && veri) {
    if (d.q) oneriler.push([`“${d.q}” aramasını temizle`, () => aramaGuncelle({ q: "" })]);
    if (d.aralik) oneriler.push(["Aralık süzgecini kapat", () => aramaGuncelle({ aralik: false })]);
    if (d.ilceler.length) oneriler.push(["İlçe seçimini kaldır", () => aramaGuncelle({ ilceler: [] })]);
    if (fs) oneriler.push(["Tüm süzgeçleri temizle", filtreleriTemizle]);
    if (il) oneriler.push(["Tüm Türkiye'de ara", () => ilSec("")]);
  }

  return (
    <div className="grid gap-5">
      <DilimKutusu />

      <div className="grid gap-3 sm:grid-cols-[1fr_16rem]">
        <label className="relative block">
          <span className="sr-only">Okul adı, ilçe veya kurum kodu ara</span>
          <Search aria-hidden size={20} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-soluk" />
          <input type="search" className="giris pr-11 pl-10" placeholder="Okul adı, ilçe veya kurum kodu" value={d.q} onChange={(e) => aramaGuncelle({ q: e.target.value })} />
          {d.q && <button className="dugme absolute top-0 right-0 px-0" aria-label="Aramayı temizle" onClick={() => aramaGuncelle({ q: "" })}><X size={18} /></button>}
        </label>
        <label className="block">
          <span className="sr-only">İl</span>
          <select className="giris font-medium" value={il ?? ""} onChange={(e) => ilSec(e.target.value)}>
            <option value="">Tüm Türkiye</option>
            {iller.map((x) => <option key={x} value={x}>{baslik(x)}</option>)}
          </select>
        </label>
      </div>

      <div className="grid items-start gap-5 md:grid-cols-[17rem_1fr] lg:grid-cols-[19rem_1fr]">
        <aside aria-label="Süzgeçler" className="kutu sticky top-20 hidden max-h-[calc(100dvh-6rem)] overflow-y-auto md:block">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-baslik text-lg font-semibold">Süzgeçler</h2>
            {fs > 0 && <button className="dugme px-2 text-[15px] text-teal-koyu" onClick={filtreleriTemizle}><RotateCcw size={16} aria-hidden />Temizle</button>}
          </div>
          <Filtreler d={d} ildeki={ildeki} il={il} />
        </aside>

        <section aria-labelledby="sonuc-baslik" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="sonuc-baslik" aria-live="polite" className="font-baslik text-lg font-semibold">
              {veri ? `${sonuc.length.toLocaleString("tr-TR")} program` : "Okullar yükleniyor…"}
              {il && <span className="font-normal text-soluk"> · {baslik(il)}</span>}
            </h2>
            <div className="flex w-full gap-2 sm:w-auto">
              <button className="dugme-sade relative md:hidden" onClick={() => filtreAc()} aria-label={fs ? `Süzgeçler, ${fs} etkin` : "Süzgeçler"}>
                <SlidersHorizontal size={18} aria-hidden />Süzgeç{fs > 0 && <span aria-hidden className="rozet">{fs}</span>}
              </button>
              <label className="min-w-0 flex-1 sm:flex-none">
                <span className="sr-only">Sıralama</span>
                <select className="giris min-h-11 py-0 text-[15px]" value={d.sirala} onChange={(e) => aramaGuncelle({ sirala: e.target.value as Siralama })}>
                  {SIRALAR.map(([k, ad]) => <option key={k} value={k}>{ad}</option>)}
                </select>
              </label>
            </div>
          </div>
          <p aria-live="polite" className="min-h-6 text-[15px] text-teal-koyu">{mesaj}</p>

          {hata ? (
            <div role="alert" className="kutu"><p>Okul listesi yüklenemedi. Bağlantını kontrol edip yeniden dene.</p>
              <button className="dugme-ana mt-3" onClick={yeniden}>Yeniden dene</button></div>
          ) : !veri ? (
            <ul className="grid gap-4 lg:grid-cols-2">{Array.from({ length: 6 }, (_, i) => <KartIskeleti key={i} />)}</ul>
          ) : !sonuc.length ? (
            <div className="kutu">
              <h3 className="font-baslik text-lg font-semibold">Bu seçimlerle okul bulunamadı</h3>
              <p className="mt-1 text-soluk">Şunlardan birini deneyebilirsin:</p>
              <div className="mt-3 flex flex-wrap gap-2">{oneriler.map(([ad, f]) => <button key={ad} className="dugme-sade" onClick={f}>{ad}</button>)}</div>
            </div>
          ) : (
            <>
              <ul className="grid gap-4 lg:grid-cols-2">
                {sonuc.slice(0, goster).map((p) => (
                  <OkulKarti key={p.id} p={p} ac={() => setSecili(p)} aralikta={!!aralik && !d.aralik && aralikta(p, aralik)} bildir={setMesaj} />
                ))}
              </ul>
              {goster < sonuc.length && (
                <button className="dugme-sade mt-5 w-full" onClick={() => setGoster((g) => g + SAYFA)}>
                  Daha fazla göster ({(sonuc.length - goster).toLocaleString("tr-TR")} program kaldı)
                </button>
              )}
              <AdSlot className="mt-6" />
            </>
          )}
          {veri && <p className="mt-6 text-sm text-soluk">Kaynak: {veri.d.kaynak} ({veri.d.okundu}). “Boş yer” e-Okul&apos;daki güncel boş kontenjandır, toplam kontenjan değildir. Yüzdelikler tabandan yaklaşık hesaplanır.{!veri.d.tamam && " Veri okuması sürüyor; bazı okullar henüz listede olmayabilir."}</p>}
        </section>
      </div>

      {d.filtreAcik && (
        <Pencere baslik="Süzgeçler" kapat={() => filtreAc(false)} alt={<>
          <button className="dugme-sade" onClick={filtreleriTemizle} disabled={!fs}>Temizle</button>
          <button className="dugme-ana flex-1" onClick={() => filtreAc(false)}>{sonuc.length.toLocaleString("tr-TR")} sonucu göster</button>
        </>}>
          <Filtreler d={d} ildeki={ildeki} il={il} />
        </Pencere>
      )}
      {secili && veri && <OkulAyrinti p={secili} veri={veri.d} kapat={() => setSecili(null)} sec={setSecili} bildir={setMesaj} />}
    </div>
  );
}

/** Ana sayfadaki "Lise ara" kısa yolu: il seçip okullar sayfasına geçer */
export function HizliAra() {
  const il = useIl();
  const { veri } = useOkulVerisi();
  const iller = useMemo(() => [...new Set(veri?.d.programlar.map((p) => p.il) ?? [])].sort((a, b) => a.localeCompare(b, "tr")), [veri]);
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <label className="flex-1">
        <span className="sr-only">İl seç</span>
        <select className="giris font-medium" value={il ?? ""} onChange={(e) => yaz<string | null>("il", e.target.value || null)}>
          <option value="">Tüm Türkiye</option>
          {iller.map((x) => <option key={x} value={x}>{baslik(x)}</option>)}
        </select>
      </label>
      <Link className="dugme-ana min-h-12" href="/okullar/"><Search size={18} aria-hidden />Liseleri göster</Link>
    </div>
  );
}

