"use client";
import { Check, Link2 } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { baslik, puanYaz, sayiYaz, tarihYaz, yuzdeYaz } from "@/lib/bicim";
import { TURLER, type OkulVerisi, type Program } from "@/lib/okul";
import { okulSluglari, okulYolu } from "@/lib/okulSlug";
import { SITE } from "@/lib/site";
import { YONLER, okulDilimi, yon } from "@/lib/yon";
import { OkulDugmeleri, TurNoktasi, YonEtiketi } from "./OkulKarti";
import { alanYaz, bosYerYaz, hazirlikYaz } from "./okulYardim";
import { Pencere } from "./Pencere";
import { GecmisTaban } from "./GecmisTaban";
import { YuzdelikSeridi } from "./YuzdelikSeridi";
import { EGRI_YILI } from "@/lib/yil";

const BENZER_SINIRI = 12;
/** Benzerleri: okulun diliminin bu katları arasındaki okullar */
const BENZER_ALT = 0.67, BENZER_UST = 1.5;

function Satir({ ad, children, not }: { ad: string; children: ReactNode; not?: string }) {
  return (
    <div className="grid grid-cols-[9.5rem_1fr] gap-x-3 border-b border-cizgi py-2.5 last:border-0 max-[380px]:grid-cols-1">
      <dt className="text-[15px] text-soluk">{ad}</dt>
      <dd className="min-w-0 font-medium">{children}{not && <span className="mt-0.5 block text-sm font-normal text-soluk">{not}</span>}</dd>
    </div>
  );
}

function Kutu({ ad, deger, not }: { ad: string; deger: string; not?: string }) {
  return (
    <div className="min-w-0 px-2.5 py-3 sm:px-4 sm:py-4">
      <dt className="etiket leading-tight">{ad}</dt>
      <dd className="sayi mt-1 text-[22px] leading-none font-semibold sm:text-3xl md:text-4xl">{deger}</dd>
      {not && <dd className="mt-1.5 text-xs leading-snug text-soluk">{not}</dd>}
    </div>
  );
}

/** Adres çubuğundaki bağlantıyı (?ayrinti=…) panoya kopyalar; 2 sn "Kopyalandı" gösterir */
function KopyalaDugmesi({ bildir }: { bildir: (m: string) => void }) {
  const [tamam, setTamam] = useState(false);
  const zaman = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (zaman.current) clearTimeout(zaman.current); }, []);
  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setTamam(true);
      if (zaman.current) clearTimeout(zaman.current);
      zaman.current = setTimeout(() => setTamam(false), 2000);
    } catch {
      bildir("Bağlantı kopyalanamadı. Adres çubuğundaki bağlantıyı kopyalayabilirsin.");
    }
  };
  return (
    <button type="button" className={`dugme-sade shrink-0 px-3 sm:px-4 ${tamam ? "border-cam text-cam" : ""}`} onClick={kopyala}
      aria-label={tamam ? "Kopyalandı" : "Bağlantıyı kopyala"}>
      {tamam ? <Check size={17} aria-hidden /> : <Link2 size={17} aria-hidden />}
      <span className="hidden sm:inline">{tamam ? "Kopyalandı" : "Bağlantıyı kopyala"}</span>
      <span className="sr-only" aria-live="polite">{tamam ? "Bağlantı kopyalandı" : ""}</span>
    </button>
  );
}

type Sekme = "genel" | "benzer";
const SEKMELER: { id: Sekme; ad: string }[] = [{ id: "genel", ad: "Genel" }, { id: "benzer", ad: "Benzerleri" }];

export function OkulAyrinti({ p, veri, dilim, kapat, sec, bildir }: {
  p: Program; veri: OkulVerisi; dilim: number | null; kapat: () => void; sec: (p: Program) => void; bildir: (m: string) => void;
}) {
  const kok = useRef<HTMLDivElement>(null);
  const kimlik = useId();
  // Sekme, okul değişince "Genel"e döner (state okul kimliğine bağlı)
  const [secim, setSecim] = useState<{ id: string; s: Sekme }>({ id: p.id, s: "genel" });
  const sekme: Sekme = secim.id === p.id ? secim.s : "genel";
  const sekmeRef = useRef<(HTMLButtonElement | null)[]>([]);

  // Başka okula geçilince içerik başa kaysın
  useEffect(() => { kok.current?.parentElement?.scrollTo({ top: 0 }); }, [p.id]);

  const kardes = useMemo(() => veri.programlar.filter((x) => x.kod === p.kod && x.id !== p.id), [veri, p]);
  const y = yon(p, dilim), od = okulDilimi(p);
  const slug = useMemo(() => okulSluglari(veri.programlar).get(p.kod), [veri, p.kod]);

  const benzer = useMemo(() => {
    const ilcede = veri.programlar.filter((x) => x.id !== p.id && x.il === p.il && x.ilce === p.ilce);
    if (od == null) {
      return [...ilcede].sort((a, b) => (b.taban ?? -Infinity) - (a.taban ?? -Infinity)).slice(0, BENZER_SINIRI);
    }
    const alt = od * BENZER_ALT, ust = od * BENZER_UST;
    return ilcede
      .map((x) => ({ x, d: okulDilimi(x) }))
      .filter((o): o is { x: Program; d: number } => o.d != null && o.d >= alt && o.d <= ust)
      // yakınlık oranla ölçülür (aralık da oransal): |ln(d / od)|; od = 0 ise fark
      .sort((a, b) => (od > 0 && a.d > 0 && b.d > 0 ? Math.abs(Math.log(a.d / od)) - Math.abs(Math.log(b.d / od)) : Math.abs(a.d - od) - Math.abs(b.d - od)))
      .slice(0, BENZER_SINIRI)
      .map((o) => o.x);
  }, [veri, p, od]);

  const sekmeSec = (s: Sekme) => setSecim({ id: p.id, s });
  const sekmeTus = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = SEKMELER.length;
    const j = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    const hedef = SEKMELER[j];
    if (!hedef) return;
    e.preventDefault();
    sekmeSec(hedef.id);
    sekmeRef.current[j]?.focus();
  };

  return (
    <Pencere baslik={p.ad} kapat={kapat} genis
      alt={<><OkulDugmeleri p={p} bildir={bildir} buyuk /><KopyalaDugmesi bildir={bildir} /></>}>
      <div ref={kok}>
        {/* Künye */}
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
          <TurNoktasi tur={p.tur} />{TURLER[p.tur].ad}
        </p>
        {p.turAdi.trim().toLocaleLowerCase("tr") !== TURLER[p.tur].ad.toLocaleLowerCase("tr") && <p className="text-[15px] text-soluk">{p.turAdi}</p>}
        <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[15px] text-soluk">
          <span><span className="text-murekkep">{baslik(p.ilce)}</span> / {baslik(p.il)}</span>
          <span>Kurum kodu <span className="sayi text-murekkep">{p.kod}</span></span>
        </p>
        {slug && (
          <a href={SITE.base + okulYolu(slug)} className="-mx-1 inline-flex min-h-11 items-center px-1 text-[15px] font-medium text-cam underline decoration-cizgi-koyu underline-offset-4" data-testid="okul-sayfasi">
            Okul sayfası: bütün programlar ve yakın okullar
          </a>
        )}

        {/* Büyük istatistik kutuları */}
        <dl className="mt-4 grid grid-cols-3 divide-x divide-cizgi rounded-lg border border-cizgi">
          <Kutu ad="Taban" deger={puanYaz(p.taban)} />
          <Kutu ad="≈ Dilim" deger={od == null ? "—" : yuzdeYaz(od)} />
          <Kutu ad="Güncel boş yer" deger={bosYerYaz(p.bosKontenjan)} not="toplam kontenjan değil" />
        </dl>
        <p className="mt-2 text-sm text-soluk">
          Taban, e-Okul emsal puanıdır ve nakillerle güncellenir; çizgi, tabanın oluşmadığını gösterir. ≈ Dilim tabandan {EGRI_YILI} puan dağılımıyla hesaplanır, resmî değildir.
        </p>

        {dilim != null && (
          <div className="mt-4 text-[15px]">
            {y ? (
              <>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1"><span className="text-soluk">Yön:</span><YonEtiketi y={y} buyuk /></p>
                <p className="mt-1">{YONLER[y].aciklama}.</p>
                <p className="text-sm text-soluk">Tahmin değil, okulun e-Okul&apos;daki güncel tabanına göre yön göstergesidir.</p>
              </>
            ) : (
              <p className="text-soluk">Taban oluşmadığı için yön hesaplanamıyor.</p>
            )}
          </div>
        )}

        {/* Yüzdelik şeridi */}
        <section className="mt-5" aria-labelledby={`${kimlik}-serit`}>
          <h3 id={`${kimlik}-serit`} className="etiket mb-2">Yüzdelik şeridi</h3>
          <YuzdelikSeridi okul={od} aday={dilim} />
          {dilim == null && od != null && <p className="mt-1 text-sm text-soluk">Yüzdelik dilimini girersen kendi yerini de şeritte görürsün.</p>}
        </section>

        {/* Sekmeler */}
        <div role="tablist" aria-label="Okul ayrıntısı" className="sticky top-0 z-10 -mx-4 mt-6 flex gap-1 border-b border-cizgi bg-yuzey px-4 md:-mx-5 md:px-5">
          {SEKMELER.map((s, i) => {
            const etkin = sekme === s.id;
            return (
              <button key={s.id} ref={(el) => { sekmeRef.current[i] = el; }} type="button" role="tab" id={`${kimlik}-sekme-${s.id}`}
                aria-selected={etkin} aria-controls={`${kimlik}-panel-${s.id}`} tabIndex={etkin ? 0 : -1}
                onClick={() => sekmeSec(s.id)} onKeyDown={(e) => sekmeTus(e, i)}
                className={`-mb-px min-h-11 border-b-2 px-3 font-semibold ${etkin ? "border-cam text-murekkep" : "border-transparent text-soluk hover:text-murekkep"}`}>
                {s.ad}{s.id === "benzer" && <span className="sayi ml-1.5 text-sm font-normal text-soluk">{benzer.length}</span>}
              </button>
            );
          })}
        </div>

        {sekme === "genel" ? (
          <div role="tabpanel" id={`${kimlik}-panel-genel`} aria-labelledby={`${kimlik}-sekme-genel`} tabIndex={0} className="pt-2">
            <dl>
              <Satir ad="Hazırlık sınıfı">{hazirlikYaz(p)}</Satir>
              <Satir ad="Yabancı dil">{p.dil ?? "—"}</Satir>
              {alanYaz(p.alan) && <Satir ad="Alan / program">{alanYaz(p.alan)}</Satir>}
              <Satir ad="Pansiyon" not="e-Okul taban listesinde yok; okuldan veya MEB duyurularından öğren.">Bilinmiyor</Satir>
              <Satir ad="Kurum kodu"><span className="sayi">{p.kod}</span></Satir>
              <Satir ad="Kaynak" not={veri.tamam ? "Kesin bilgi için e-Okul'u esas al." : "Okuma sürüyor; veri henüz eksik. Kesin bilgi için e-Okul'u esas al."}>
                {veri.kaynak} · <span className="sayi">{tarihYaz(veri.okundu)}</span>
              </Satir>
            </dl>
            <GecmisTaban p={p} kaynak={veri.gecmisKaynak} />
            {kardes.length > 0 && (
              <section className="mt-5">
                <h3 className="etiket mb-2">Bu okulun diğer programları</h3>
                <ul className="border-t border-cizgi">
                  {kardes.map((k) => (
                    <li key={k.id} className="border-b border-cizgi">
                      <button type="button" className="flex min-h-11 w-full items-center justify-between gap-3 py-2 text-left hover:text-cam" onClick={() => sec(k)}>
                        <span className="min-w-0">{k.turAdi}{k.dil ? ` · ${k.dil}` : ""}{alanYaz(k.alan) ? ` · ${alanYaz(k.alan)}` : ""}</span>
                        <span className="sayi shrink-0">{puanYaz(k.taban)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        ) : (
          <div role="tabpanel" id={`${kimlik}-panel-benzer`} aria-labelledby={`${kimlik}-sekme-benzer`} tabIndex={0} className="pt-3">
            <h3 className="etiket mb-2">
              {od == null ? `Aynı ilçedeki okullar (${baslik(p.ilce)}), tabana göre` : `Aynı ilçede (${baslik(p.ilce)}), dilimi bu okula yakın olanlar`}
            </h3>
            {od != null && (
              <p className="mb-2 text-sm text-soluk">
                Dilimi <span className="sayi">{yuzdeYaz(od * BENZER_ALT)}</span> ile <span className="sayi">{yuzdeYaz(od * BENZER_UST)}</span> arasında olanlar, yakınlığa göre; en fazla {BENZER_SINIRI} okul.
              </p>
            )}
            {benzer.length === 0 ? (
              <p className="text-[15px] text-soluk">
                {od == null ? "Bu ilçede başka okul yok." : "Bu ilçede dilimi bu okula yakın başka okul yok."}
              </p>
            ) : (
              <ul className="border-t border-cizgi">
                {benzer.map((x) => {
                  const xd = okulDilimi(x), xy = yon(x, dilim);
                  return (
                    <li key={x.id} className="border-b border-cizgi">
                      <button type="button" className="flex min-h-11 w-full items-start gap-3 py-2.5 text-left hover:text-cam" onClick={() => sec(x)}>
                        <span className="mt-2"><TurNoktasi tur={x.tur} /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block leading-snug font-medium">{x.ad}</span>
                          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-soluk">
                            {TURLER[x.tur].kisa}{alanYaz(x.alan) ? ` · ${alanYaz(x.alan)}` : ""}
                            <YonEtiketi y={xy} />
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="sayi block font-semibold text-murekkep">{puanYaz(x.taban)}</span>
                          <span className="sayi block text-sm text-soluk">≈ {xd == null ? "—" : yuzdeYaz(xd)}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </Pencere>
  );
}
