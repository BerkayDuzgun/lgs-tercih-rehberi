"use client";
import { useEffect, useState } from "react";
import { puanYaz, yuzdeYaz } from "@/lib/bicim";
import type { Program } from "@/lib/okul";
import { TERCIH_SINIRI, listeDegistir, yaz } from "@/lib/store";
import { okulDilimi } from "@/lib/yon";

/** Paylaşım bağlantısı yalnız program kodlarını taşır (ör. 750641-1); dilim, puan ya da ad gibi kişisel bilgi taşımaz */
const KOD = /^\d{3,8}-\d{1,2}$/;
export const paylasimAdresi = (liste: string[]) => (typeof location === "undefined" ? "" : `${location.origin}/tercihlerim/?l=${liste.join(",")}`);

function adrestenOku(): string[] | null {
  const l = new URLSearchParams(location.search).get("l");
  if (l == null) return null;
  return [...new Set(l.split(",").map((x) => x.trim()).filter((x) => KOD.test(x)))].slice(0, TERCIH_SINIRI);
}
/** Paylaşım parametresini adresten siler: yenileyince panel yeniden çıkmasın */
const adresiTemizle = () => history.replaceState(history.state, "", location.pathname);

/** /tercihlerim/?l=… ile gelen liste: önce gösterilir, kullanıcı isterse kendi taslağına alınır (sessizce üzerine yazılmaz) */
export function GelenListe({ harita, mevcut }: { harita: Map<string, Program> | null; mevcut: string[] }) {
  const [gelen, setGelen] = useState<string[] | null>(null);
  const [mesaj, setMesaj] = useState("");
  const [ekMesaj, setEkMesaj] = useState("");
  useEffect(() => setGelen(adrestenOku()), []);
  if (mesaj) return <p role="status" data-testid="gelen-mesaj" className="mb-4 border-l-2 border-cam pl-4 text-[15px]">{mesaj}</p>;
  if (!gelen) return null;
  const bilinen = harita ? gelen.filter((id) => harita.has(id)) : gelen;
  const al = () => {
    if (mevcut.length && !window.confirm(`Bu cihazdaki ${mevcut.length} okulluk taslağın, paylaşılan listeyle değiştirilsin mi?`)) return;
    yaz("liste", bilinen);
    adresiTemizle();
    setGelen(null);
    setMesaj(`Paylaşılan liste taslağın oldu (${bilinen.length} okul).`);
  };
  const birak = () => { adresiTemizle(); setGelen(null); };
  const ortak = gelen.filter((id) => mevcut.includes(id)).length;
  const ekle = (id: string, ad: string) => setEkMesaj(listeDegistir(id) ? `${ad} listene eklendi.` : `Listen dolu (${TERCIH_SINIRI} okul); önce birini çıkar.`);
  return (
    <section aria-labelledby="gelen-baslik" data-testid="gelen-liste" className="yazdirma mb-6 border border-l-4 border-cizgi border-l-cam bg-yuzey p-4">
      <h2 id="gelen-baslik" className="text-lg font-semibold">Sana bir tercih listesi paylaşıldı</h2>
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
        <button type="button" className="dugme-sade" onClick={birak}>{mevcut.length ? "Kendi listemde kal" : "Kapat"}</button>
      </div>
    </section>
  );
}
