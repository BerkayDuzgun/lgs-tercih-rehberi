"use client";
import { useEffect, useState } from "react";
import { puanYaz, yuzdeYaz } from "@/lib/bicim";
import type { Program } from "@/lib/okul";
import { TERCIH_SINIRI, listeDegistir, yaz } from "@/lib/store";
import { okulDilimi } from "@/lib/yon";
import { paylasimCoz, type Okunan } from "@/lib/paylasim";

export const paylasimAdresi = (liste: string[]) => (typeof location === "undefined" ? "" : `${location.origin}/tercihlerim/?l=${liste.join(",")}`);

function adrestenOku(): Okunan | null {
  const l = new URLSearchParams(location.search).get("l");
  return l == null ? null : paylasimCoz(l);
}

/** Paylaşılan görünüm arama motorunda dizinlenmesin: statik sayfa sorgu dizgisine göre değişemediği için
 *  noindex etiketi tarayıcıda eklenir; canonical zaten /tercihlerim/. Paylaşım kapanınca eski değer geri gelir. */
function noindexKoy(): () => void {
  let m = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  const eski = m?.content ?? null;
  if (!m) { m = document.createElement("meta"); m.name = "robots"; document.head.appendChild(m); }
  m.content = "noindex, follow";
  m.dataset.paylasim = "1";
  const el = m;
  return () => { if (eski == null) el.remove(); else { el.content = eski; delete el.dataset.paylasim; } };
}
/** Paylaşım parametresini adresten siler: yenileyince panel yeniden çıkmasın */
const adresiTemizle = () => history.replaceState(history.state, "", location.pathname);

/** /tercihlerim/?l=… ile gelen liste: önce gösterilir, kullanıcı isterse kendi taslağına alınır (sessizce üzerine yazılmaz) */
export function GelenListe({ harita, mevcut }: { harita: Map<string, Program> | null; mevcut: string[] }) {
  const [okunan, setOkunan] = useState<Okunan | null>(null);
  const [mesaj, setMesaj] = useState("");
  const [ekMesaj, setEkMesaj] = useState("");
  useEffect(() => setOkunan(adrestenOku()), []);
  const acik = okunan != null;
  useEffect(() => (acik ? noindexKoy() : undefined), [acik]);
  if (mesaj) return <p role="status" data-testid="gelen-mesaj" className="mb-4 border-l-2 border-cam pl-4 text-[15px]">{mesaj}</p>;
  if (!okunan) return null;
  const gelen = okunan.kodlar;
  const bilinen = harita ? gelen.filter((id) => harita.has(id)) : gelen;
  const eskimis = gelen.length - bilinen.length;
  const yeni = bilinen.filter((id) => !mevcut.includes(id));
  const sigan = Math.max(0, TERCIH_SINIRI - mevcut.length);
  const kapat = (m: string) => { adresiTemizle(); setOkunan(null); setMesaj(m); };
  const atlandi = eskimis ? ` ${eskimis} okul artık verimizde olmadığı için atlandı.` : "";
  const al = () => {
    if (mevcut.length && !window.confirm(`Bu cihazdaki ${mevcut.length} okulluk taslağın, paylaşılan listeyle değiştirilsin mi?`)) return;
    yaz("liste", bilinen);
    kapat(`Paylaşılan liste taslağın oldu (${bilinen.length} okul).${atlandi}`);
  };
  const sonaEkle = () => {
    const eklenen = yeni.slice(0, sigan);
    yaz("liste", [...mevcut, ...eklenen]);
    const sigmayan = yeni.length - eklenen.length, zaten = bilinen.length - yeni.length;
    kapat(`${eklenen.length} okul listenin sonuna eklendi.${zaten ? ` ${zaten} okul zaten listendeydi.` : ""}${sigmayan ? ` ${sigmayan} okul sığmadı (en fazla ${TERCIH_SINIRI} okul).` : ""}${atlandi}`);
  };
  const birak = () => { adresiTemizle(); setOkunan(null); };
  const notlar = [
    okunan.fazla > 0 && `Bağlantıda ${gelen.length + okunan.fazla} okul vardı; taslak en fazla ${TERCIH_SINIRI} okul alır, ilk ${TERCIH_SINIRI} okul gösteriliyor.`,
    okunan.bozuk > 0 && `Bağlantıdaki ${okunan.bozuk} kod okunamadı ve atlandı (bağlantı eksik ya da bozuk kopyalanmış olabilir).`,
    harita && eskimis > 0 && `${eskimis} okul artık verimizde yok; aktarırken atlanır.`,
  ].filter((x): x is string => !!x);
  const ortak = gelen.filter((id) => mevcut.includes(id)).length;
  const ekle = (id: string, ad: string) => setEkMesaj(listeDegistir(id) ? `${ad} listene eklendi.` : `Listen dolu (${TERCIH_SINIRI} okul); önce birini çıkar.`);
  return (
    <section aria-labelledby="gelen-baslik" data-testid="gelen-liste" className="yazdirma mb-6 border border-l-4 border-cizgi border-l-cam bg-yuzey p-4">
      <h2 id="gelen-baslik" className="text-lg font-semibold">Sana bir tercih listesi paylaşıldı{gelen.length > 0 && <span className="font-normal text-soluk"> (<span className="sayi">{gelen.length}</span> okul)</span>}</h2>
      {notlar.length > 0 && <ul role="status" data-testid="gelen-not" className="mt-2 grid gap-1 border-l-2 border-terra-koyu pl-3 text-[15px]">{notlar.map((n) => <li key={n}>{n}</li>)}</ul>}
      {!gelen.length ? <p className="mt-2 text-[15px]">Bağlantıdaki liste okunamadı; bağlantı eksik kopyalanmış olabilir.</p> : (
        <>
          {mevcut.length > 0 && harita && <p className="mt-1 text-[15px]" data-testid="gelen-ortak">Senin listenle ortak: <b className="sayi">{ortak}</b> okul.</p>}
          <ol className="mt-2 grid list-decimal gap-2 pl-6 text-[15px]">
            {gelen.map((id) => {
              const p = harita?.get(id);
              return (
                <li key={id} data-ortak={mevcut.includes(id) || undefined}>
                  {!harita ? id : !p ? <span className="text-soluk">{id}: bu okul artık listede yok</span> : (
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <span className="min-w-0">
                        <span className="font-medium">{p.ad}</span>
                        <span className="sayi block text-sm text-soluk">taban {puanYaz(p.taban)} · ≈ {yuzdeYaz(okulDilimi(p))}</span>
                      </span>
                      {mevcut.includes(id)
                        ? <span className="text-sm font-semibold text-cam">✓ Senin listende de var</span>
                        : <button type="button" className="dugme-sade px-3 text-sm" onClick={() => ekle(id, p.ad)}>Listeme ekle</button>}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          <p className="mt-2 text-sm text-soluk">Bu sayfaya yalnız okullar gelir; arkadaşının puanı ya da dilimi gelmez.</p>
        </>
      )}
      <p aria-live="polite" className="mt-2 text-[15px] text-cam empty:hidden">{ekMesaj}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {bilinen.length > 0 && <button type="button" className="dugme-sade" onClick={al} disabled={!harita}>{mevcut.length ? "Listemi bununla değiştir" : "Bu listeyi taslağım yap"}</button>}
        {mevcut.length > 0 && yeni.length > 0 && <button type="button" className="dugme-sade" onClick={sonaEkle} disabled={!harita || sigan === 0}>{sigan === 0 ? "Listen dolu (sona eklenemez)" : "Listemin sonuna ekle"}</button>}
        <button type="button" className="dugme-sade" onClick={birak}>{mevcut.length ? "Kendi listemde kal" : "Kapat"}</button>
      </div>
    </section>
  );
}
