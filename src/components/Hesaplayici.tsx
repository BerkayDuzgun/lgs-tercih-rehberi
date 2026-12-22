"use client";
import Link from "next/link";
import { useState } from "react";
import { girdiOku, puanYaz, yuzdeYaz } from "@/lib/bicim";
import { DERSLER, KAYNAK, bosMu, cevapKodla, net, puanHesapla, puanNetten, yuzdelik, yuzdelikHatasi, type Cevap, type DersId, type Netler } from "@/lib/hesap";

const BOS = Object.fromEntries(DERSLER.map((d) => [d.id, { d: 0, y: 0 }])) as Record<DersId, Cevap>;
const netYaz = (n: number) => n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** net: doğru/yanlış sayısı; netler: deneme karnesindeki netler; puan: LGS puanı */
export type HesapModu = "net" | "netler" | "puan";
const MODLAR: [HesapModu, string][] = [["net", "Doğru/yanlış"], ["netler", "Net"], ["puan", "Puan"]];
const BOS_NET = Object.fromEntries(DERSLER.map((d) => [d.id, ""])) as Record<DersId, string>;
/** Net en az −soru/3 (hepsi yanlış), en çok soru sayısı */
const netGecerli = (s: string, soru: number) => { const n = girdiOku(s); return n != null && n >= -soru / 3 && n <= soru; };
const SIFIR = Object.fromEntries(DERSLER.map((d) => [d.id, 0])) as Netler;
const TOPLAM_SORU = DERSLER.reduce((t, d) => t + d.soru, 0);
/** Bir netin puana katkısı (puan netlerde doğrusaldır) */
const BIRIM = Object.fromEntries(DERSLER.map((d) => [d.id, puanNetten({ ...SIFIR, [d.id]: 1 }) - puanNetten(SIFIR)])) as Record<DersId, number>;
const AGIR_ONCE = [...DERSLER].sort((a, b) => BIRIM[b.id] - BIRIM[a.id]);
/** Yalnız toplam net: netler soru sayısına göre dağılmış varsayılır; aralık, netlerin en çok ve en az puan getiren derslerde toplandığı uçlardır (yanlışsız) */
function toplamdan(t: number) {
  const dagit = (sira: typeof AGIR_ONCE) => {
    let k = t; const n = { ...SIFIR };
    for (const d of sira) { const x = Math.min(d.soru, k); n[d.id] = x; k -= x; }
    return puanNetten(n);
  };
  return {
    orta: puanNetten(Object.fromEntries(DERSLER.map((d) => [d.id, (t * d.soru) / TOPLAM_SORU])) as Netler),
    en: dagit(AGIR_ONCE), az: dagit([...AGIR_ONCE].reverse()),
  };
}
const giris = "sayi min-h-11 w-full rounded-md border border-cizgi-koyu bg-yuzey px-1 text-center text-lg focus:border-cam";

/** Doğru/yanlış veya puandan yaklaşık yüzdelik dilim; sonucu kullan() ile arama ekranına aktarır */
export function Hesaplayici({ ilkMod = "net", kullan }: { ilkMod?: HesapModu; kullan: (dilim: number, puan: number) => void }) {
  const [mod, setMod] = useState<HesapModu>(ilkMod);
  const [c, setC] = useState(BOS);
  const [metin, setMetin] = useState("");
  const [nt, setNt] = useState(BOS_NET);
  const [tp, setTp] = useState("");
  const tpSayi = girdiOku(tp);
  const tpGecerli = tpSayi != null && tpSayi >= 0 && tpSayi <= TOPLAM_SORU;
  const ntHatali = DERSLER.filter((d) => nt[d.id].trim() !== "" && !netGecerli(nt[d.id], d.soru));
  const ntDolu = DERSLER.some((d) => nt[d.id].trim() !== "");
  const degis = (id: DersId, alan: "d" | "y", s: string, soru: number) =>
    setC((x) => {
      const diger = x[id][alan === "d" ? "y" : "d"];
      return { ...x, [id]: { ...x[id], [alan]: Math.min(soru - diger, Number(s.replace(/\D/g, "").slice(0, 2))) } };
    });
  const deger = girdiOku(metin);
  const gecerli = mod === "net" ? Object.values(c).some((x) => x.d + x.y > 0)
    : mod === "netler" ? (ntDolu ? !ntHatali.length : tp.trim() !== "" && tpGecerli) : deger !== null && deger >= 100 && deger <= 500;
  const netlerden = () => Object.fromEntries(DERSLER.map((d) => [d.id, girdiOku(nt[d.id]) ?? 0])) as Netler;
  const toplam = mod === "netler" && !ntDolu && gecerli ? toplamdan(tpSayi!) : null;
  const puan = !gecerli ? null : mod === "net" ? puanHesapla(c) : mod === "netler" ? (toplam ? toplam.orta : puanNetten(netlerden())) : deger!;
  const dilim = puan === null ? null : yuzdelik(puan);
  const hata = puan === null ? null : yuzdelikHatasi(puan);

  return (
    <div>
      <div role="group" aria-label="Hesaplama türü" className="mb-4 grid grid-cols-3 gap-2">
        {MODLAR.map(([m, ad]) => (
          <button key={m} className="secim justify-center px-1 text-center leading-tight" aria-pressed={mod === m} onClick={() => { setMod(m); setMetin(""); }}>{ad}</button>
        ))}
      </div>
      {mod === "net" ? (
        <>
          <div className="etiket grid grid-cols-[minmax(0,1fr)_minmax(0,3.75rem)_minmax(0,3.75rem)_minmax(0,3.5rem)] gap-2 text-center" aria-hidden><span /><span>Doğru</span><span>Yanlış</span><span>Net</span></div>
          {DERSLER.map((d) => (
            <div key={d.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,3.75rem)_minmax(0,3.75rem)_minmax(0,3.5rem)] items-center gap-2 border-b border-cizgi py-1.5 last:border-0">
              <span className="leading-tight font-medium">{d.ad}<small className="block text-sm font-normal text-soluk">{d.soru} soru</small></span>
              <input aria-label={`${d.ad} doğru`} inputMode="numeric" enterKeyHint="next" autoComplete="off" className={giris} placeholder="0" value={c[d.id].d || ""} onChange={(e) => degis(d.id, "d", e.target.value, d.soru)} />
              <input aria-label={`${d.ad} yanlış`} inputMode="numeric" enterKeyHint="next" autoComplete="off" className={giris} placeholder="0" value={c[d.id].y || ""} onChange={(e) => degis(d.id, "y", e.target.value, d.soru)} />
              <b className="sayi text-center">{netYaz(net(c[d.id]))}</b>
            </div>
          ))}
          <button className="dugme mt-1 px-2 text-[15px] text-cam underline underline-offset-4" onClick={() => setC(BOS)}>Temizle</button>
        </>
      ) : mod === "netler" ? (
        <>
          <label className="mb-3 grid grid-cols-[minmax(0,1fr)_minmax(0,6rem)] items-center gap-2 rounded-md bg-krem px-2 py-1.5">
            <span className="leading-tight font-medium">Yalnız toplam netini mi biliyorsun?<small className="block text-sm font-normal text-soluk">Toplam net, en çok {TOPLAM_SORU}{tp.trim() !== "" && !tpGecerli && <span className="text-terra-koyu"> · 0 ile {TOPLAM_SORU} arası yaz</span>}</small></span>
            <input aria-label="Toplam net" aria-invalid={(tp.trim() !== "" && !tpGecerli) || undefined} inputMode="decimal" enterKeyHint="done" autoComplete="off" className={giris} placeholder="ör. 70"
              value={tp} onChange={(e) => setTp(e.target.value.replace(/[^\d.,]/g, "").slice(0, 5))} />
          </label>
          <p className="mb-2 text-[15px] text-soluk">{ntDolu && tp.trim() ? "Ders netlerini yazdığın için toplam kullanılmıyor. " : "Ya da "}deneme karnesindeki netleri ders ders yaz (ör. 16,67); sonuç böyle daha doğru olur. Boş bıraktığın ders 0 sayılır.</p>
          {DERSLER.map((d) => {
            const yanlis = ntHatali.includes(d);
            return (
              <label key={d.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,6rem)] items-center gap-2 border-b border-cizgi py-1.5 last:border-0">
                <span className="leading-tight font-medium">{d.ad}<small className="block text-sm font-normal text-soluk">{d.soru} soru{yanlis && <span className="text-terra-koyu"> · en çok {d.soru}</span>}</small></span>
                <input aria-label={`${d.ad} neti`} aria-invalid={yanlis || undefined} inputMode="decimal" enterKeyHint="next" autoComplete="off" className={giris} placeholder="0"
                  value={nt[d.id]} onChange={(e) => setNt((x) => ({ ...x, [d.id]: e.target.value.replace(/[^\d.,-]/g, "").slice(0, 6) }))} />
              </label>
            );
          })}
          <button className="dugme mt-1 px-2 text-[15px] text-cam underline underline-offset-4" onClick={() => { setNt(BOS_NET); setTp(""); }}>Temizle</button>
        </>
      ) : (
        <label className="block font-medium">LGS puanı (100–500)
          <input className={`${giris} mt-2 min-h-14 text-2xl`} inputMode="decimal" enterKeyHint="done" autoComplete="off" placeholder="432,50" value={metin} onChange={(e) => setMetin(e.target.value)} />
          {metin && !gecerli && <span role="alert" className="mt-1 block text-[15px] text-terra-koyu">100 ile 500 arasında bir puan yaz.</span>}
        </label>
      )}
      <div aria-live="polite" className="mt-4 border-t-2 border-murekkep pt-3">
        {puan === null || dilim === null ? <p className="text-soluk">Sonuç için bilgileri gir.</p> : (
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="etiket">≈ Yüzdelik dilim</p>
              <p data-testid="dilim" className="sayi text-4xl font-semibold text-cam">{yuzdeYaz(dilim)}</p>
              {hata && <p className="sayi text-sm text-soluk" data-testid="dilim-araligi">yaklaşık {yuzdeYaz(hata.alt)} – {yuzdeYaz(hata.ust)}</p>}
              {mod === "puan"
                ? <p className="text-[15px] text-soluk"><span data-testid="puan" className="sayi">{puanYaz(puan)}</span> puanın 2026 dağılımındaki yeri</p>
                : <p className="text-[15px] text-soluk">≈ <span data-testid="puan" className="sayi">{puanYaz(puan)}</span> puan · tahmindir, resmî puan farklı olabilir</p>}
              {toplam && <p className="mt-1 max-w-sm text-sm text-soluk" data-testid="toplam-araligi">Netlerin derslere soru sayısına göre dağıldığı varsayıldı. Dağılıma göre puan yaklaşık <span className="sayi">{puanYaz(toplam.az)}</span> ile <span className="sayi">{puanYaz(toplam.en)}</span> arasında olabilir (dilim <span className="sayi">{yuzdeYaz(yuzdelik(toplam.en))}</span> – <span className="sayi">{yuzdeYaz(yuzdelik(toplam.az))}</span>); Türkçe, matematik ve fen netleri daha çok puan getirir.</p>}
            </div>
            <button className="dugme-ana" onClick={() => kullan(Math.round(dilim * 100) / 100, Math.round(puan * 100) / 100)}>Bu dilimle okulları göster</button>
          </div>
        )}
      </div>
      {mod !== "puan" && (
        <p className="mt-3 text-[15px]">
          <Link className="inline-flex min-h-11 items-center font-medium text-cam underline decoration-cizgi-koyu underline-offset-4 hover:decoration-cam" data-testid="ayrintili-hesap"
            href={mod === "netler" || bosMu(c) ? "/hesapla/" : `/hesapla/?n=${cevapKodla(c)}`}>Ayrıntılı hesap, hedef okul ve deneme takibi →</Link>
        </p>
      )}
      <p className="mt-4 text-sm text-soluk">Yaklaşık hesaptır; resmî puan ve dilim MEB&apos;in sonuç belgesindekidir.{" "}
        {mod !== "puan" && <>Üç yanlış bir doğruyu götürür ({KAYNAK.net}); Türkçe, matematik ve fen 4, diğer dersler 1 katsayılıdır ({KAYNAK.katsayi}). MEB standart sapmaları yayımlamadığı için bunlar 2026 sınav raporundaki güçlük ve güvenirlikten kestirilir. </>}
        Dilim, Altınordu İlçe Millî Eğitim Müdürlüğü&apos;nün yayımladığı 2026 puan–yüzdelik tablosundan hesaplanır. Dilim aralığı eğrinin resmî tablo noktalarından ölçülen sapmasıdır; 2027 dağılımı farklı olabilir.</p>
    </div>
  );
}
