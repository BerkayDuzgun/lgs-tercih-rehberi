"use client";
import Link from "next/link";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Link2, Printer } from "lucide-react";
import { baslik, girdiYaz, puanYaz, yuzdeYaz } from "@/lib/bicim";
import {
  BOS_CEVAP, DERSLER, KAYNAK, adimlar, bosMu, cevapCoz, cevapKodla, duzelt, hedefeKacNet, net, netler, OTURUMLAR, oturumOzeti, puanHesapla, yuzdelik, yuzdelikAraligi, yuzdelikHatasi,
  type Cevaplar, type DersId, type Muaf,
} from "@/lib/hesap";
import type { Program } from "@/lib/okul";
import { yaz } from "@/lib/store";
import { useUrlDurum, type UrlKodlayici } from "@/lib/urlDurum";
import { YONLER, YON_RENK, YON_SIRASI, bosYonSayaci, okulDilimi, yon, type Yon } from "@/lib/yon";
import { DenemeTakibi, muafOku, muafYaz, uzunTarih, bugun } from "./DenemeTakibi";
import { HedefNet, artisYaz, netYaz } from "./HedefNet";
import { TurNoktasi, YonEtiketi } from "./OkulKarti";
import { useOkulVerisi, yer } from "./okulYardim";
import { AdSlot } from "./AdSlot";
import { YerlesimGercekleri } from "./YerlesimGercekleri";
import { EGRI_YILI } from "@/lib/yil";

/** Sayfanın tüm durumu; adres çubuğuna yazılır: ?n=15-3.12-2.…&muaf=din,dil&il=Konya&hedef=750641-1 */
type Durum = { c: Cevaplar; muaf: Muaf; il: string | null; hedef: string | null };
const ILK: Durum = { c: BOS_CEVAP, muaf: {}, il: null, hedef: null };

const HESAP_URL: UrlKodlayici<Durum> = {
  yaz: (d) => ({
    n: bosMu(d.c) ? undefined : cevapKodla(d.c),
    muaf: muafYaz(d.muaf),
    il: d.il ? baslik(d.il) : undefined,
    hedef: d.hedef ?? undefined,
  }),
  oku: (p, v) => ({
    c: cevapCoz(p.get("n")) ?? v.c,
    muaf: muafOku(p.get("muaf")),
    il: p.get("il")?.trim() ? p.get("il")!.trim().toLocaleUpperCase("tr") : null,
    hedef: p.get("hedef")?.trim() || null,
  }),
};

const yuvarla = (n: number) => Math.round(n * 100) / 100;
const iki = (n: number) => n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const muafMi = (id: DersId, m: Muaf) => (id === "din" && !!m.din) || (id === "dil" && !!m.dil);
const giris = "sayi min-h-11 w-full min-w-0 rounded-md border border-cizgi-koyu bg-yuzey px-1 text-center text-lg focus:border-cam disabled:bg-krem disabled:text-soluk";
const baglanti = "font-medium text-cam underline decoration-cizgi-koyu underline-offset-4 hover:decoration-cam";
const SATIR = "grid grid-cols-[minmax(0,1fr)_minmax(0,2.75rem)_minmax(0,2.75rem)_minmax(0,2rem)_minmax(0,3rem)] items-center gap-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,4rem)_minmax(0,4rem)_minmax(0,2.75rem)_minmax(0,4rem)] sm:gap-2";

export function HesapPaneli() {
  const [d, setD, hazir] = useUrlDurum<Durum>(ILK, HESAP_URL);
  const { veri, hata, yeniden } = useOkulVerisi();
  const { c, muaf } = d;
  const bos = bosMu(c);
  const puan = bos ? null : puanHesapla(c, muaf);
  const dilim = puan == null ? null : yuzdelik(puan);

  const iller = useMemo(() => veri ? [...new Set(veri.d.programlar.map((p) => p.il))].sort((a, b) => a.localeCompare(b, "tr")) : [], [veri]);
  const il = d.il && (!veri || iller.includes(d.il)) ? d.il : null;

  // Soru sayısını aşan ya da sayı olmayan girdi düzeltilir ve dersin altında görünür bir uyarı çıkar
  const [uyari, setUyari] = useState<{ id: DersId; metin: string } | null>(null);
  const degis = (id: DersId, alan: "d" | "y", s: string) => {
    const k = DERSLER.find((z) => z.id === id)!;
    const diger = c[id][alan === "d" ? "y" : "d"];
    const istenen = Number(s.replace(/\D/g, "").slice(0, 2)) || 0;
    const v = Math.min(k.soru - diger, istenen);
    const ad = alan === "d" ? "doğru" : "yanlış";
    if (istenen > v) setUyari({ id, metin: `${k.ad} ${k.soru} soru: ${diger} ${alan === "d" ? "yanlış" : "doğru"} varken en çok ${v} ${ad} girilebilir; ${v} yazıldı.` });
    else if (/[^\d\s]/.test(s)) setUyari({ id, metin: `${k.ad}: yalnız 0 ya da pozitif tam sayı girilebilir; ${v} yazıldı.` });
    else if (uyari?.id === id) setUyari(null);
    setD((x) => ({ ...x, c: duzelt({ ...x.c, [id]: { ...x.c[id], [alan]: Math.min(k.soru - x.c[id][alan === "d" ? "y" : "d"], istenen) } }) }));
  };
  const muafDegis = (k: "din" | "dil") => setD((x) => ({ ...x, muaf: { ...x.muaf, [k]: !x.muaf[k] } }));
  const setHedef = (hedef: string | null) => setD((x) => ({ ...x, hedef }));

  return (
    <div className="mx-auto max-w-5xl px-4 pt-5 pb-6 md:pt-8 md:pb-10">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] md:items-start md:gap-8">
        {/* 1. Net girişi: kitapçıktaki gibi iki oturum, her biri ayrı kart */}
        <section aria-labelledby="net-baslik" className="yazdirma min-w-0">
          <h2 id="net-baslik" className="text-xl font-semibold">Netlerin</h2>
          <p className="mt-1 text-[15px] text-soluk">Her ders için doğru ve yanlış sayını yaz; boş ve net kendiliğinden hesaplanır.{" "}
            Yalnız netlerini biliyorsan <Link prefetch={false} href="/" className="text-cam underline underline-offset-4">ana sayfadaki “Netlerden hesapla”</Link> daha hızlı.</p>

          {OTURUMLAR.map((o) => {
            const oz = oturumOzeti(o, c, muaf);
            return (
              <section key={o.id} aria-labelledby={`oturum-${o.id}`} data-testid={`oturum-${o.id}`} data-net={yuvarla(oz.net)}
                className="kutu mt-4 p-3 md:p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h3 id={`oturum-${o.id}`} className="text-lg font-semibold">{o.ad}</h3>
                  <p className="etiket">{o.sira}. oturum · {oz.soru} soru{oz.sure ? ` · ${oz.sure} dk` : ""}</p>
                </div>
                <div className="mt-2">
                  <div className={`etiket ${SATIR} pb-1 text-center max-sm:tracking-normal`} aria-hidden>
                    <span className="text-left">Ders</span><span>Doğru</span><span>Yanlış</span><span>Boş</span><span>Net</span>
                  </div>
                  {o.dersler.map((id) => {
                    const k = DERSLER.find((x) => x.id === id)!;
                    const m = muafMi(k.id, muaf);
                    const x = c[k.id];
                    return (
                      <Fragment key={k.id}>
                      <div role="group" aria-label={k.ad} data-testid={`ders-${k.id}`} className={`${SATIR} border-t border-cizgi py-1.5 ${m ? "opacity-60" : ""}`}>
                        <span className="text-[15px] leading-tight font-medium sm:text-base">{k.ad}<small className="block text-sm font-normal text-soluk">{k.soru} soru</small></span>
                        <input aria-label={`${k.ad} doğru`} inputMode="numeric" enterKeyHint="next" autoComplete="off" pattern="[0-9]*" min={0} max={k.soru} className={giris} placeholder="0" disabled={m}
                          value={x.d || ""} onChange={(e) => degis(k.id, "d", e.target.value)} />
                        <input aria-label={`${k.ad} yanlış`} inputMode="numeric" enterKeyHint="next" autoComplete="off" pattern="[0-9]*" min={0} max={k.soru} className={giris} placeholder="0" disabled={m}
                          value={x.y || ""} onChange={(e) => degis(k.id, "y", e.target.value)} />
                        <span className="sayi text-center text-soluk" data-testid={`bos-${k.id}`}><span className="sr-only">Boş </span>{m ? "—" : k.soru - x.d - x.y}</span>
                        <b className="sayi text-center text-[15px] sm:text-base" data-testid={`net-${k.id}`} data-deger={m ? undefined : net(x)}>
                          <span className="sr-only">Net </span>{m ? <span className="font-normal text-soluk">muaf</span> : iki(net(x))}
                        </b>
                      </div>
                      {uyari?.id === k.id && (
                        <p role="status" data-testid={`uyari-${k.id}`} className="mb-1.5 border-l-4 border-terra bg-terra-acik px-2 py-1 text-sm text-murekkep">{uyari.metin}</p>
                      )}
                      </Fragment>
                    );
                  })}
                  <div className={`${SATIR} border-t-2 border-murekkep/70 pt-2`} data-testid={`ara-${o.id}`}>
                    <span className="text-[15px] font-semibold sm:text-base">{o.ad.split(" ")[0]} ara net</span>
                    <span className="sayi text-center text-soluk"><span className="sr-only">Doğru </span>{oz.d}</span>
                    <span className="sayi text-center text-soluk"><span className="sr-only">Yanlış </span>{oz.y}</span>
                    <span className="sayi text-center text-soluk"><span className="sr-only">Boş </span>{oz.bos}</span>
                    <b className="sayi text-center text-base sm:text-lg" aria-live="polite"><span className="sr-only">Ara net </span>{iki(oz.net)}</b>
                  </div>
                  <p className="sayi mt-1 text-right text-sm text-soluk">en çok {oz.soru} net</p>
                </div>
              </section>
            );
          })}

          {/* Muafiyet çoğu öğrenciyi ilgilendirmez: girişlerin altında */}
          <div role="group" aria-labelledby="muaf-baslik" className="mt-4">
            <p id="muaf-baslik" className="text-[15px] text-soluk">Muafiyetin varsa seç; o dersin puanı diğer derslerine göre hesaplanır.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="secim" aria-pressed={!!muaf.din} data-testid="muaf-din" onClick={() => muafDegis("din")}>Din kültüründen muafım</button>
              <button type="button" className="secim" aria-pressed={!!muaf.dil} data-testid="muaf-dil" onClick={() => muafDegis("dil")}>Yabancı dilden muafım</button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-start justify-between gap-2">
            <p className="max-w-[26rem] flex-1 text-sm text-soluk">3 yanlış 1 doğruyu götürür (net = doğru − yanlış ÷ 3). Kaynak: {KAYNAK.net}. Oturum düzeni: {KAYNAK.oturum}.</p>
            <button type="button" className="dugme px-3 text-[15px] text-cam underline underline-offset-4" data-testid="temizle"
              disabled={bos} onClick={() => { setUyari(null); setD((x) => ({ ...x, c: BOS_CEVAP })); }}>Temizle</button>
          </div>
        </section>

        {/* 3. Sonuç */}
        <Sonuc c={c} muaf={muaf} puan={puan} dilim={dilim} il={il} />
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6">
        <UygunOkullar dilim={dilim} il={il} iller={iller} setIl={(v) => setD((x) => ({ ...x, il: v }))} hedef={d.hedef} setHedef={setHedef}
          programlar={veri?.d.programlar ?? null} tamam={veri?.d.tamam ?? true} hata={hata} yeniden={yeniden} />
        <AdSlot yer="sonuc" className="mt-2" />
        <div className="yazdirma"><YerlesimGercekleri dilim={dilim} /></div>
        <div className="yazdirma">
          <HedefNet c={c} muaf={muaf} hedef={d.hedef} setHedef={setHedef} programlar={veri?.d.programlar ?? null} harita={veri?.harita ?? null} hata={hata} yeniden={yeniden} />
        </div>
        <div className="yazdirma">
          <DenemeTakibi c={c} muaf={muaf} yukle={(k, m) => setD((x) => ({ ...x, c: k, muaf: m }))} />
        </div>
        <PaylasYazdir />
      </div>

      {hazir && <YazdirmaOzeti c={c} muaf={muaf} puan={puan} dilim={dilim} hedef={d.hedef && veri ? veri.harita.get(d.hedef) ?? null : null} />}
    </div>
  );
}

/** Sonuç bloğu: masaüstünde sağda yapışkan, mobilde tablonun hemen altında */
function Sonuc({ c, muaf, puan, dilim, il }: { c: Cevaplar; muaf: Muaf; puan: number | null; dilim: number | null; il: string | null }) {
  const [kayit, setKayit] = useState("");
  const aralik = puan == null ? null : yuzdelikAraligi(puan);
  const hata = puan == null ? null : yuzdelikHatasi(puan);
  return (
    <section aria-labelledby="sonuc-baslik" className="kutu yazdirma min-w-0 border-t-2 border-t-murekkep md:sticky md:top-4">
      <h2 id="sonuc-baslik" className="text-xl font-semibold">Sonuç</h2>
      <div aria-live="polite" aria-atomic="true">
        {puan == null || dilim == null || !aralik ? (
          <p className="mt-2 text-[15px] text-soluk" data-testid="sonuc-bos">Sonuç için en az bir derste doğru veya yanlış sayını gir.</p>
        ) : (
          <dl className="mt-3 grid grid-cols-2 gap-4">
            <div>
              <dt className="etiket">Yaklaşık puan</dt>
              <dd className="sayi whitespace-nowrap text-3xl font-semibold md:text-4xl" data-testid="puan" data-deger={yuvarla(puan)}><span className="mr-1 text-xl font-normal text-soluk md:text-2xl">≈</span>{puanYaz(puan)}</dd>
            </div>
            <div>
              <dt className="etiket">Yaklaşık yüzdelik dilim</dt>
              <dd className="sayi whitespace-nowrap text-3xl font-semibold text-cam md:text-4xl" data-testid="dilim" data-deger={yuvarla(dilim)}><span className="mr-1 text-xl font-normal text-soluk md:text-2xl">≈</span>{yuzdeYaz(dilim)}</dd>
              {hata && <dd className="sayi mt-1 text-sm text-soluk" data-testid="dilim-araligi" data-alt={yuvarla(hata.alt)} data-ust={yuvarla(hata.ust)}>yaklaşık {yuzdeYaz(hata.alt)} – {yuzdeYaz(hata.ust)}</dd>}
            </div>
          </dl>
        )}
      </div>
      <p className="mt-3 text-[15px]">MEB standart sapmaları yayımlamadığı için puan birkaç puan sapabilir. Dilim aralığı, eğrinin resmî tablo noktalarından ölçülen sapmasıdır; {EGRI_YILI + 1} dağılımı farklı olabilir.</p>
      <p className="mt-2 text-xs text-soluk">Kaynaklar: katsayılar {KAYNAK.katsayi}; standart sapma kestirimi {KAYNAK.sapma}; yüzdelik {KAYNAK.yuzdelik}</p>

      {puan != null && dilim != null && (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link className="dugme-ana" data-testid="dilimle-okullar"
              href={`/?dilim=${girdiYaz(yuvarla(dilim))}${il ? `&il=${encodeURIComponent(baslik(il))}` : ""}`}>Bu dilimle tüm okulları gör</Link>
            <button type="button" className="dugme-sade" data-testid="dilim-kaydet"
              onClick={() => { yaz<number | null>("yuzdelik", yuvarla(dilim)); yaz<number | null>("puan", yuvarla(puan)); setKayit(`Dilimin (≈ ${yuzdeYaz(yuvarla(dilim))}) kaydedildi; lise aramasında kullanılacak.`); }}>
              Dilimimi kaydet
            </button>
          </div>
          <p aria-live="polite" className="mt-2 min-h-6 text-sm text-soluk">{kayit}</p>
          <Nasil c={c} muaf={muaf} puan={puan} dilim={dilim} />
        </>
      )}
    </section>
  );
}

/** "Nasıl hesaplandı?": adimlar() ile ders ders hesap */
function Nasil({ c, muaf, puan, dilim }: { c: Cevaplar; muaf: Muaf; puan: number; dilim: number }) {
  const a = adimlar(c, muaf);
  const sayilan = a.filter((x) => !x.muaf);
  const pay = sayilan.reduce((t, x) => t + x.katki, 0), payda = sayilan.reduce((t, x) => t + x.enCok, 0);
  const { alt, ust } = yuzdelikAraligi(puan);
  return (
    <details className="mt-3 border-t border-cizgi pt-3" data-testid="nasil">
      <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-cam">Nasıl hesaplandı?</summary>
      <div className="mt-2 text-[15px]">
        <h3 className="font-semibold">1. Netten katkıya</h3>
        <p className="mt-1 text-sm text-soluk">
          Net = doğru − yanlış ÷ 3 ({KAYNAK.net}). Katsayı: Türkçe, Matematik ve Fen 4, diğerleri 1 ({KAYNAK.katsayi}). MEB standart sapmayı (s) yayımlamaz; s, {KAYNAK.sapma} verilerinden kestirilir.
          Katkı = katsayı ÷ s × (net + soru ÷ 3); en çok = katsayı ÷ s × 4 × soru ÷ 3.
        </p>
        <div className="mt-2 overflow-x-auto">
          <table className="sayi w-full min-w-[30rem] text-right text-sm">
            <thead className="text-soluk">
              <tr className="border-b border-cizgi">
                <th scope="col" className="py-1 text-left font-medium">Ders</th><th scope="col" className="font-medium">D</th><th scope="col" className="font-medium">Y</th>
                <th scope="col" className="font-medium">Net</th><th scope="col" className="font-medium">Katsayı</th><th scope="col" className="font-medium">≈ s</th>
                <th scope="col" className="font-medium">Katkı / en çok</th>
              </tr>
            </thead>
            <tbody>
              {a.map((x) => (
                <tr key={x.id} className={`border-b border-cizgi ${x.muaf ? "text-soluk" : ""}`}>
                  <th scope="row" className="py-1 text-left font-sans font-medium">{x.ad}</th>
                  <td>{x.d}</td><td>{x.y}</td><td>{iki(x.net)}</td><td>{x.katsayi}</td><td>{iki(x.sapma)}</td>
                  <td>{x.muaf ? "muaf, sayılmaz" : `${iki(x.katki)} / ${iki(x.enCok)}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {sayilan.length < a.length && <p className="mt-2 text-sm text-soluk">Muaf olduğun ders hesaba katılmaz; kalan dersler 100–500 ölçeğine yayılır ({KAYNAK.muaf}).</p>}

        <h3 className="mt-4 font-semibold">2. Puan</h3>
        <p className="mt-1">MSP = 100 + 400 × (katkı toplamı ÷ en çok toplamı)</p>
        <p className="sayi mt-1 break-words" data-testid="formul">= 100 + 400 × ({iki(pay)} ÷ {iki(payda)}) ≈ {puanYaz(puan)}</p>
        <p className="mt-1 text-sm text-soluk">Kaynak belge: {KAYNAK.olcek}, yayım tarihi: —</p>

        <h3 className="mt-4 font-semibold">3. Yüzdelik dilim</h3>
        <p className="mt-1">MEB ulusal puan–yüzdelik tablosu yayımlamadığı için yerleştirme sonuçlarındaki taban puan/yüzdelik çiftlerinden ara değer hesaplanır.</p>
        <p className="mt-1">
          Puanın iki tablo noktası arasında: <span className="sayi">{puanYaz(alt[0])} puan → {yuzdeYaz(alt[1])}</span> ve <span className="sayi">{puanYaz(ust[0])} puan → {yuzdeYaz(ust[1])}</span>.
          Aradaki değer, noktalardan geçen ve hiç ters dönmeyen bir eğriyle tahmin edildi: <span className="sayi">≈ {yuzdeYaz(dilim)}</span>.
        </p>
        <p className="mt-1 text-sm text-soluk">Kaynak belge: {KAYNAK.yuzdelik}, yayım tarihi: —</p>
      </div>
    </details>
  );
}

/** 4. Dilime göre il içindeki okullar: yön sayaçları ve kısa liste */
function UygunOkullar({ dilim, il, iller, setIl, hedef, setHedef, programlar, tamam, hata, yeniden }: {
  dilim: number | null; il: string | null; iller: string[]; setIl: (il: string | null) => void; hedef: string | null; setHedef: (id: string | null) => void;
  programlar: Program[] | null; tamam: boolean; hata: boolean; yeniden: () => void;
}) {
  const sonuc = useMemo(() => {
    if (!programlar || dilim == null) return null;
    const gruplar: Record<Yon, { p: Program; od: number }[]> = { cokzor: [], iddiali: [], hedef: [], guclu: [] };
    for (const p of programlar) {
      if (il && p.il !== il) continue;
      const y = yon(p, dilim);
      if (y) gruplar[y].push({ p, od: okulDilimi(p)! });
    }
    const yakin = (l: { p: Program; od: number }[]) => [...l].sort((a, b) => Math.abs(a.od - dilim) - Math.abs(b.od - dilim));
    const idd = yakin(gruplar.iddiali).slice(0, 2), guc = yakin(gruplar.guclu).slice(0, 2);
    const hed = yakin(gruplar.hedef).slice(0, 8 - idd.length - guc.length);
    const sayilar = bosYonSayaci();
    for (const y of YON_SIRASI) sayilar[y] = gruplar[y].length;
    return { sayilar, liste: [...hed, ...idd, ...guc] };
  }, [programlar, dilim, il]);
  const dilimYaz = dilim == null ? "" : girdiYaz(yuvarla(dilim));

  return (
    <section aria-labelledby="uygun-baslik" className="kutu yazdirma" data-testid="uygun-okullar">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="uygun-baslik" className="text-xl font-semibold">Sana uygun okullar</h2>
        <label className="block w-full text-[15px] font-medium sm:w-64">İl
          <select className="giris mt-1" data-testid="il-sec" value={il ?? ""} onChange={(e) => setIl(e.target.value || null)}>
            <option value="">Tüm Türkiye</option>
            {iller.map((x) => <option key={x} value={x}>{baslik(x)}</option>)}
          </select>
        </label>
      </div>

      {hata ? (
        <p className="mt-3 text-[15px]">Okul verisi yüklenemedi. <button type="button" className="dugme px-2 text-cam underline underline-offset-4" onClick={yeniden}>Tekrar dene</button></p>
      ) : dilim == null ? (
        <p className="mt-3 text-[15px] text-soluk">Netlerini girdiğinde dilimine göre okulları burada göreceksin.</p>
      ) : !sonuc ? (
        <p className="js-gerek mt-3 text-[15px] text-soluk">Okul verisi yükleniyor…</p>
      ) : (
        <>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Yöne göre okul sayısı" data-testid="yon-sayaclari">
            {YON_SIRASI.map((y) => (
              <li key={y} className="rounded-md border border-cizgi bg-krem px-2 py-2 sm:px-3" data-yon={y} data-sayi={sonuc.sayilar[y]}>
                <span className="yon-nokta text-sm font-semibold" style={{ "--yon": YON_RENK[y].css } as CSSProperties}>{YONLER[y].ad}</span>
                <span className="sayi text-2xl font-semibold">{sonuc.sayilar[y].toLocaleString("tr-TR")}</span>
                <span className="block text-xs text-soluk">okul</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-soluk">Yön, okulun tabanına karşılık gelen yaklaşık dilimin seninkiyle kıyasıdır; yerleşme tahmini değildir.{!tamam && " Okul verisi henüz tamamlanmadı; bazı okullar eksik olabilir."}</p>

          {sonuc.liste.length === 0 ? (
            <p className="mt-3 text-[15px]">{il ? `${baslik(il)} için tabanı oluşmuş okul bulunamadı.` : "Tabanı oluşmuş okul bulunamadı."}</p>
          ) : (
            <ul className="mt-3 divide-y divide-cizgi border-y border-cizgi" data-testid="uygun-liste">
              {sonuc.liste.map(({ p, od }) => (
                <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5">
                  <div className="min-w-0 flex-1 basis-56">
                    <p className="flex items-center gap-2 font-medium"><TurNoktasi tur={p.tur} /><span className="break-words">{p.ad}</span></p>
                    <p className="text-sm text-soluk">{yer(p)}</p>
                  </div>
                  <p className="text-sm">
                    <span className="text-soluk">Taban </span><span className="sayi">{puanYaz(p.taban)}</span>
                    <span className="text-soluk"> · ≈ </span><span className="sayi">{yuzdeYaz(od)}</span>
                  </p>
                  <YonEtiketi y={yon(p, dilim)} />
                  <div className="flex gap-2">
                    <button type="button" className={`${hedef === p.id ? "dugme-ana" : "dugme-sade"} px-3 text-[15px]`} aria-pressed={hedef === p.id}
                      aria-label={`Hedef yap: ${p.ad}`} onClick={() => setHedef(hedef === p.id ? null : p.id)}>Hedef yap</button>
                    <Link className="dugme-sade px-3 text-[15px]" aria-label={`Ayrıntı: ${p.ad}`} href={`/?ayrinti=${encodeURIComponent(p.id)}&dilim=${dilimYaz}`}>Ayrıntı</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-[15px]">
            <Link className={baglanti} href={`/?dilim=${dilimYaz}${il ? `&il=${encodeURIComponent(baslik(il))}` : ""}`}>Bütün listeyi lise aramasında aç</Link>
          </p>
        </>
      )}
    </section>
  );
}

/** Yazdır / PDF ve bağlantı kopyalama */
function PaylasYazdir() {
  const [kopya, setKopya] = useState(false);
  const zaman = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (zaman.current) clearTimeout(zaman.current); }, []);
  return (
    <div className="yazdirma flex flex-wrap items-center gap-2">
      <button type="button" className="dugme-sade" data-testid="yazdir" onClick={() => window.print()}><Printer size={18} aria-hidden />Yazdır / PDF</button>
      <button type="button" className="dugme-sade" data-testid="kopyala"
        onClick={() => {
          navigator.clipboard?.writeText(location.href).then(() => {
            setKopya(true);
            if (zaman.current) clearTimeout(zaman.current);
            zaman.current = setTimeout(() => setKopya(false), 2000);
          }, () => setKopya(false));
        }}>
        <Link2 size={18} aria-hidden />Bağlantıyı kopyala
      </button>
      <span aria-live="polite" className="text-[15px] text-cam" data-testid="kopyalandi">{kopya ? "Kopyalandı" : ""}</span>
    </div>
  );
}

/** Yalnızca kâğıtta görünen özet */
function YazdirmaOzeti({ c, muaf, puan, dilim, hedef }: { c: Cevaplar; muaf: Muaf; puan: number | null; dilim: number | null; hedef: Program | null }) {
  const s = hedef?.taban != null ? hedefeKacNet(netler(c), hedef.taban, muaf) : null;
  const hucre = "border border-[#999] px-2 py-0.5";
  return (
    <div className="yalniz-yazdir text-black" data-testid="yazdirma-ozeti">
      <p>Tarih: {uzunTarih(bugun())}</p>
      <h2 className="mt-3 text-lg font-semibold">Netler</h2>
      <table className="mt-1 w-full border-collapse text-sm">
        <thead><tr><th className={`${hucre} text-left`}>Ders</th><th className={hucre}>Doğru</th><th className={hucre}>Yanlış</th><th className={hucre}>Boş</th><th className={hucre}>Net</th></tr></thead>
        <tbody>
          {OTURUMLAR.map((o) => {
            const oz = oturumOzeti(o, c, muaf);
            return [
              ...o.dersler.map((id) => {
                const k = DERSLER.find((z) => z.id === id)!, m = muafMi(k.id, muaf), x = c[k.id];
                return (
                  <tr key={k.id}>
                    <td className={hucre}>{k.ad}</td>
                    <td className={`${hucre} text-center`}>{m ? "—" : x.d}</td><td className={`${hucre} text-center`}>{m ? "—" : x.y}</td>
                    <td className={`${hucre} text-center`}>{m ? "—" : k.soru - x.d - x.y}</td><td className={`${hucre} text-center`}>{m ? "muaf" : iki(net(x))}</td>
                  </tr>
                );
              }),
              <tr key={o.id} className="font-semibold">
                <td className={hucre}>{o.ad} ara net ({o.sira}. oturum)</td>
                <td className={`${hucre} text-center`}>{oz.d}</td><td className={`${hucre} text-center`}>{oz.y}</td>
                <td className={`${hucre} text-center`}>{oz.bos}</td><td className={`${hucre} text-center`}>{iki(oz.net)}</td>
              </tr>,
            ];
          })}
        </tbody>
      </table>
      <p className="mt-3 text-base">Yaklaşık puan: <b>{puan == null ? "—" : `≈ ${puanYaz(puan)}`}</b> · Yaklaşık yüzdelik dilim: <b>{dilim == null ? "—" : `≈ ${yuzdeYaz(dilim)}`}</b></p>
      {hedef && (
        <>
          <h2 className="mt-3 text-lg font-semibold">Hedef okul</h2>
          <p>{hedef.ad} ({yer(hedef)}) · taban {puanYaz(hedef.taban)}{hedef.taban != null && ` · ≈ ${yuzdeYaz(okulDilimi(hedef))}`}</p>
          {hedef.taban == null && <p>Bu programın tabanı oluşmamış; hedef hesaplanamaz.</p>}
          {s?.durum === "zaten" && <p>Şu anki netlerin bu tabanı geçiyor (≈ {puanYaz(s.puan)} puan).</p>}
          {s?.durum === "ulasilamaz" && <p>Bu taban, bu hesapla ulaşılabilecek en yüksek puanın (≈ {puanYaz(s.enCok)}) üstünde.</p>}
          {s?.durum === "secenek" && (
            <ul className="list-disc pl-5">
              {s.secenekler.map((o) => <li key={o.ad}>{o.ad}: {artisYaz(o)} (toplam +{netYaz(o.toplam)} net, ≈ {puanYaz(o.puan)} puan)</li>)}
            </ul>
          )}
        </>
      )}
      <p className="mt-3">Bu sonuçlar yaklaşıktır. MEB standart sapmaları yayımlamadığı için puan birkaç puan sapabilir; dilim, iki tablo noktası arasında tahmin edilir. Resmî sonuç MEB&apos;in açıkladığı puandır.</p>
      <p className="mt-1 text-xs">Kaynaklar: {KAYNAK.net}; {KAYNAK.katsayi}; {KAYNAK.sapma}; {KAYNAK.olcek}; {KAYNAK.yuzdelik}</p>
    </div>
  );
}
