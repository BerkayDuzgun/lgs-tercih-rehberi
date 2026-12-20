"use client";
import { Check, Plus } from "lucide-react";
import { TURLER, type OkulTuru, type Program } from "@/lib/okul";
import { puanYaz, yuzdeYaz } from "@/lib/bicim";
import { KIYAS_SINIRI, TERCIH_SINIRI, kiyasDegistir, listeDegistir, useKiyas, useListe } from "@/lib/store";
import { YONLER, okulDilimi, type Yon } from "@/lib/yon";
import { hazirlikYaz, yer } from "./okulYardim";

export function TurNoktasi({ tur }: { tur: OkulTuru }) {
  return <i aria-hidden className={`inline-block size-2.5 shrink-0 rounded-full ${TURLER[tur].zemin}`} />;
}

/** Yön etiketi: İddialı terra, Hedef çam çerçeve, Güçlü ihtimal çam dolgu açık. Sade, küçük. */
const YON_STIL: Record<Yon, string> = {
  iddiali: "border-terra text-terra-koyu",
  hedef: "border-cam text-cam",
  guclu: "border-cam-acik bg-cam-acik text-cam-koyu",
};
export function YonEtiketi({ y }: { y: Yon | null }) {
  if (!y) return null;
  return <span className={`inline-flex items-center rounded-sm border px-1.5 py-px text-[13px] font-semibold whitespace-nowrap ${YON_STIL[y]}`}>{YONLER[y].ad}</span>;
}

/** Listeye ekle / Kıyasla; sınır dolunca bildir() ile söyler */
export function OkulDugmeleri({ p, bildir, buyuk }: { p: Program; bildir: (m: string) => void; buyuk?: boolean }) {
  const liste = useListe(), kiyas = useKiyas();
  const listede = liste.includes(p.id), kiyasta = kiyas.includes(p.id);
  const boy = buyuk ? "flex-1" : "px-3 text-[15px]";
  return (
    <>
      <button className={`${listede ? "dugme-ana" : "dugme-sade"} ${boy}`} aria-pressed={listede}
        onClick={() => {
          if (!listeDegistir(p.id)) bildir(`Tercih taslağın dolu (${TERCIH_SINIRI} okul). Yeni okul için önce birini çıkar.`);
          else bildir(listede ? `${p.ad} taslaktan çıkarıldı.` : `${p.ad} taslağa eklendi.`);
        }}>
        {listede ? <Check size={17} aria-hidden /> : <Plus size={17} aria-hidden />}{listede ? "Listede" : "Listeye ekle"}
      </button>
      <button className={`dugme-sade ${boy} ${kiyasta ? "border-cam text-cam" : ""}`} aria-pressed={kiyasta}
        onClick={() => {
          if (!kiyasDegistir(p.id)) bildir(`En fazla ${KIYAS_SINIRI} okulu karşılaştırabilirsin.`);
          else bildir(kiyasta ? `${p.ad} karşılaştırmadan çıkarıldı.` : `${p.ad} karşılaştırmaya eklendi.`);
        }}>
        {kiyasta ? "Kıyasta" : "Kıyasla"}
      </button>
    </>
  );
}

/** Sonuç satırı: ince tür şeridi, okul adı, üç sayı, künye satırı ve düğmeler */
export function OkulKarti({ p, ac, y, bildir }: { p: Program; ac: () => void; y: Yon | null; bildir: (m: string) => void }) {
  const dilim = okulDilimi(p);
  return (
    <li className={`relative border-b border-l-4 border-b-cizgi bg-white ${TURLER[p.tur].serit} last:border-b-0`}>
      <div className="grid gap-x-6 gap-y-2 px-4 pt-3 pb-2 md:grid-cols-[1fr_auto] md:items-center md:pb-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-soluk">
            <span className="font-medium text-murekkep">{TURLER[p.tur].kisa}</span>
            <span aria-hidden>·</span><span>{yer(p)}</span>
            <YonEtiketi y={y} />
          </p>
          <h3 className="mt-0.5 text-[17px] leading-snug font-semibold">
            {/* Başlık düğmesi satırın tamamını kaplar; alttaki düğmeler z-10 ile üstte kalır */}
            <button className="text-left after:absolute after:inset-0 after:content-[''] hover:text-cam focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-terra" onClick={ac}>{p.ad}</button>
          </h3>
          <p className="mt-1 text-sm text-soluk">
            Hazırlık: <span className="text-murekkep">{hazirlikYaz(p)}</span> · Dil: <span className="text-murekkep">{p.dil ?? "—"}</span> · Pansiyon: bu kaynakta yok
          </p>
        </div>
        <dl className="grid grid-cols-3 border-y border-cizgi py-1.5 md:w-72 md:border-0 md:py-0">
          <div><dt className="etiket">Taban</dt><dd className="sayi text-[17px] font-semibold">{puanYaz(p.taban)}</dd></div>
          <div><dt className="etiket">≈ Dilim</dt><dd className="sayi text-[17px] font-semibold">{dilim == null ? "—" : yuzdeYaz(dilim)}</dd></div>
          <div><dt className="etiket">Boş yer</dt><dd className="sayi text-[17px] font-semibold">{p.bosKontenjan ?? "—"}</dd></div>
        </dl>
      </div>
      <div className="relative z-10 flex justify-end gap-2 px-4 pb-3">
        <OkulDugmeleri p={p} bildir={bildir} />
      </div>
    </li>
  );
}

export function SatirIskeleti() {
  return (
    <li aria-hidden className="border-b border-l-4 border-cizgi bg-white px-4 py-4 last:border-b-0">
      <div className="h-3 w-40 animate-pulse rounded-sm bg-cizgi" />
      <div className="mt-2 h-5 w-3/4 animate-pulse rounded-sm bg-cizgi" />
      <div className="mt-3 h-10 w-full animate-pulse rounded-sm bg-krem" />
    </li>
  );
}
