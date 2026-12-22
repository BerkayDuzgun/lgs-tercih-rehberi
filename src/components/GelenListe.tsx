"use client";
import { useEffect, useState } from "react";
import type { Program } from "@/lib/okul";
import { TERCIH_SINIRI, yaz } from "@/lib/store";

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
  return (
    <section aria-labelledby="gelen-baslik" data-testid="gelen-liste" className="yazdirma mb-6 border border-l-4 border-cizgi border-l-cam bg-yuzey p-4">
      <h2 id="gelen-baslik" className="text-lg font-semibold">Sana bir tercih listesi paylaşıldı</h2>
      {!gelen.length ? <p className="mt-2 text-[15px]">Bağlantıdaki liste okunamadı; bağlantı eksik kopyalanmış olabilir.</p> : (
        <>
          <ol className="mt-2 list-decimal space-y-1 pl-6 text-[15px]">
            {gelen.map((id) => <li key={id}>{harita ? harita.get(id)?.ad ?? <span className="text-soluk">{id}: bu okul artık listede yok</span> : id}</li>)}
          </ol>
          <p className="mt-2 text-sm text-soluk">Bağlantı yalnız okul kodlarını taşır; paylaşanın dilimi ya da puanı içinde yoktur.</p>
        </>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {bilinen.length > 0 && <button type="button" className="dugme-ana" onClick={al} disabled={!harita}>Bu listeyi taslağım yap</button>}
        <button type="button" className="dugme-sade" onClick={birak}>{mevcut.length ? "Kendi listemde kal" : "Kapat"}</button>
      </div>
    </section>
  );
}
