"use client";
import { Check, Plus } from "lucide-react";
import { TURLER, type OkulTuru, type Program } from "@/lib/okul";
import { puanYaz, yuzdeYaz } from "@/lib/bicim";
import { KIYAS_SINIRI, TERCIH_SINIRI, kiyasDegistir, listeDegistir, useKiyas, useListe } from "@/lib/store";
import { YONLER, YON_RENK, okulDilimi, type Yon } from "@/lib/yon";
import { alanYaz, hazirlikYaz, yer } from "./okulYardim";
import { YuzdelikSeridi } from "./YuzdelikSeridi";

export function TurNoktasi({ tur }: { tur: OkulTuru }) {
  return <i aria-hidden className={`inline-block size-2.5 shrink-0 rounded-full ${TURLER[tur].zemin}`} />;
}

/** Yön etiketi: ince renkli sol şerit + metin (renk tek başına anlam taşımaz) */
export function YonEtiketi({ y, buyuk }: { y: Yon | null; buyuk?: boolean }) {
  if (!y) return null;
  return (
    <span className={`inline-flex items-center border-l-[3px] pl-1.5 font-semibold whitespace-nowrap text-murekkep ${buyuk ? "text-[15px]" : "text-[13px]"} ${YON_RENK[y].serit}`}>
      {YONLER[y].ad}
    </span>
  );
}

/** Listeye ekle / Kıyasla; sınır dolunca bildir() ile söyler */
export function OkulDugmeleri({ p, bildir, buyuk }: { p: Program; bildir: (m: string) => void; buyuk?: boolean }) {
  const liste = useListe(), kiyas = useKiyas();
  const listede = liste.includes(p.id), kiyasta = kiyas.includes(p.id);
  const boy = buyuk ? "flex-1 whitespace-nowrap px-3" : "px-3 text-[15px]";
  return (
    <>
      <button className={`${listede ? "dugme-ana" : "dugme-sade"} ${boy}`} aria-pressed={listede}
        onClick={() => {
          if (!listeDegistir(p.id)) bildir(`Tercih taslağın dolu (${TERCIH_SINIRI} okul). Yeni okul için önce birini çıkar.`);
          else bildir(listede ? `${p.ad} listenden çıkarıldı.` : `${p.ad} listene eklendi.`);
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

/** Sonuç kartı: ince tür şeridi, künye, üç sayı, mini yüzdelik şeridi, künye satırı ve düğmeler */
export function OkulKarti({ p, ac, y, aday, bildir }: { p: Program; ac: () => void; y: Yon | null; aday: number | null; bildir: (m: string) => void }) {
  const dilim = okulDilimi(p);
  return (
    <li className={`giris-anim relative flex flex-col border-l-4 bg-yuzey transition-colors duration-150 hover:bg-cam-acik/40 ${TURLER[p.tur].serit}`}>
      <div className="flex-1 px-4 pt-3">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-soluk">
          <span className="font-medium text-murekkep">{TURLER[p.tur].kisa}</span>
          {p.dil && <><span aria-hidden>·</span><span className="font-medium text-murekkep">{p.dil}</span></>}
          <span aria-hidden>·</span><span>{yer(p)}</span>
          <span className="ml-auto"><YonEtiketi y={y} /></span>
        </p>
        <h3 className="mt-1 text-[17px] leading-snug font-semibold">
          {/* Başlık düğmesi kartın tamamını kaplar; alttaki düğmeler z-10 ile üstte kalır */}
          <button className="text-left after:absolute after:inset-0 after:content-[''] hover:text-cam focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-terra" onClick={ac}>{p.ad}</button>
        </h3>
        {p.alan && <p className="text-sm font-medium text-murekkep" data-testid="kart-alan">{alanYaz(p.alan)}</p>}
        <dl className="mt-2 grid grid-cols-3 border-y border-cizgi py-1.5">
          <div><dt className="etiket">Taban</dt><dd className="sayi text-lg font-semibold">{puanYaz(p.taban)}</dd></div>
          <div><dt className="etiket">≈ Dilim</dt><dd className="sayi text-lg font-semibold">{dilim == null ? "—" : yuzdeYaz(dilim)}</dd></div>
          <div><dt className="etiket">Boş yer</dt><dd className="sayi text-lg font-semibold">{p.bosKontenjan ?? "—"}</dd></div>
        </dl>
        <YuzdelikSeridi okul={dilim} aday={aday} kucuk className="mt-2" />
        <p className="mt-2 text-sm text-soluk">
          Hazırlık sınıfı: <span className="text-murekkep">{hazirlikYaz(p)}</span>
        </p>
      </div>
      <div className="relative z-10 flex justify-end gap-2 px-4 pt-2 pb-3">
        <OkulDugmeleri p={p} bildir={bildir} />
      </div>
    </li>
  );
}

export function SatirIskeleti() {
  return (
    <li aria-hidden className="border-l-4 border-cizgi bg-yuzey px-4 py-4">
      <div className="h-3 w-40 animate-pulse rounded-sm bg-cizgi" />
      <div className="mt-2 h-5 w-3/4 animate-pulse rounded-sm bg-cizgi" />
      <div className="mt-3 h-10 w-full animate-pulse rounded-sm bg-krem" />
    </li>
  );
}
