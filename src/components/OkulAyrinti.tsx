"use client";
import type { ReactNode } from "react";
import { baslik, puanYaz, tarihYaz, yuzdeYaz } from "@/lib/bicim";
import { TURLER, type OkulVerisi, type Program } from "@/lib/okul";
import { YONLER, okulDilimi, yon } from "@/lib/yon";
import { OkulDugmeleri, TurNoktasi, YonEtiketi } from "./OkulKarti";
import { alanYaz, hazirlikYaz } from "./okulYardim";
import { Pencere } from "./Pencere";

function Satir({ ad, children, not }: { ad: string; children: ReactNode; not?: string }) {
  return (
    <div className="grid grid-cols-[9.5rem_1fr] gap-x-3 border-b border-cizgi py-2.5 last:border-0 max-[380px]:grid-cols-1">
      <dt className="text-[15px] text-soluk">{ad}</dt>
      <dd className="font-medium">{children}{not && <span className="mt-0.5 block text-sm font-normal text-soluk">{not}</span>}</dd>
    </div>
  );
}

export function OkulAyrinti({ p, veri, dilim, kapat, sec, bildir }: {
  p: Program; veri: OkulVerisi; dilim: number | null; kapat: () => void; sec: (p: Program) => void; bildir: (m: string) => void;
}) {
  const kardes = veri.programlar.filter((x) => x.kod === p.kod && x.id !== p.id);
  const y = yon(p, dilim), od = okulDilimi(p);
  return (
    <Pencere baslik={p.ad} kapat={kapat} alt={<OkulDugmeleri p={p} bildir={bildir} buyuk />}>
      <p className="flex items-center gap-2 font-medium"><TurNoktasi tur={p.tur} />{TURLER[p.tur].ad}</p>
      <p className="text-[15px] text-soluk">{p.turAdi}</p>
      <dl className="mt-3 border-t border-cizgi">
        <Satir ad="İl / ilçe">{baslik(p.il)} / {baslik(p.ilce)}</Satir>
        <Satir ad="Taban puan" not="e-Okul emsal puanı; nakillerle güncellenir. Çizgi, tabanın oluşmadığını gösterir."><span className="sayi">{puanYaz(p.taban)}</span></Satir>
        <Satir ad="≈ Yüzdelik dilim" not="Tabandan 2026 puan dağılımıyla hesaplanır; resmî değildir."><span className="sayi">{od == null ? "—" : yuzdeYaz(od)}</span></Satir>
        {dilim != null && <Satir ad="Yön" not={y ? `${YONLER[y].aciklama}. Tahmin değil, geçmiş tabana göre yön göstergesidir.` : "Taban olmadığı için hesaplanamıyor."}>{y ? <YonEtiketi y={y} /> : "—"}</Satir>}
        <Satir ad="Güncel boş kontenjan" not="e-Okul'da şu an görünen boş yer; toplam kontenjan değildir."><span className="sayi">{p.bosKontenjan ?? "—"}</span></Satir>
        <Satir ad="Hazırlık sınıfı">{hazirlikYaz(p)}</Satir>
        <Satir ad="Yabancı dil">{p.dil ?? "—"}</Satir>
        {alanYaz(p.alan) && <Satir ad="Alan / program">{alanYaz(p.alan)}</Satir>}
        <Satir ad="Pansiyon" not="Okuldan veya MEB duyurularından öğren.">Bu kaynakta yok</Satir>
        <Satir ad="Kurum kodu"><span className="sayi">{p.kod}</span></Satir>
      </dl>
      {kardes.length > 0 && (
        <section className="mt-5">
          <h3 className="etiket mb-2">Bu okulun diğer programları</h3>
          <ul className="border-t border-cizgi">
            {kardes.map((k) => (
              <li key={k.id} className="border-b border-cizgi">
                <button className="flex min-h-11 w-full items-center justify-between gap-3 py-2 text-left hover:text-cam" onClick={() => sec(k)}>
                  <span>{k.turAdi}{k.dil ? ` · ${k.dil}` : ""}{alanYaz(k.alan) ? ` · ${alanYaz(k.alan)}` : ""}</span>
                  <span className="sayi shrink-0">{puanYaz(k.taban)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="mt-4 text-sm text-soluk">Kaynak: {veri.kaynak} · {tarihYaz(veri.okundu)}. Kesin bilgi için e-Okul&apos;u esas al.</p>
    </Pencere>
  );
}
