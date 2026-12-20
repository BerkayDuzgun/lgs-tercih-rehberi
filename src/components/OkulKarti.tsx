"use client";
import { Check, Columns3, Plus } from "lucide-react";
import { yuzdelik } from "@/lib/hesap";
import { TURLER, puanYaz, yuzdeYaz, type OkulTuru, type Program } from "@/lib/okul";
import { KIYAS_SINIRI, TERCIH_SINIRI, kiyasDegistir, listeDegistir, useKiyas, useListe } from "@/lib/store";
import { yer } from "./okulYardim";

/** Tür rozetindeki renkli nokta (metin koyu kalır, kontrast için) */
export const TUR_NOKTA: Record<OkulTuru, string> = {
  fen: "bg-tur-fen", anadolu: "bg-tur-anadolu", sosyal: "bg-tur-sosyal", "imam-hatip": "bg-tur-ihl", mesleki: "bg-tur-mesleki", diger: "bg-soluk",
};

export function TurRozeti({ tur }: { tur: OkulTuru }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-murekkep">
      <i aria-hidden className={`size-2.5 rounded-full ${TUR_NOKTA[tur]}`} />{TURLER[tur].kisa}
    </span>
  );
}

/** Listeye ekle / Kıyasla düğmeleri; sınır dolunca bildir() ile kullanıcıya söyler */
export function OkulDugmeleri({ p, bildir, buyuk }: { p: Program; bildir: (m: string) => void; buyuk?: boolean }) {
  const liste = useListe(), kiyas = useKiyas();
  const listede = liste.includes(p.id), kiyasta = kiyas.includes(p.id);
  const boy = buyuk ? "flex-1" : "flex-1 px-3 text-[15px]";
  return (
    <>
      <button className={`${listede ? "dugme-ana" : "dugme-sade"} ${boy}`} aria-pressed={listede}
        onClick={() => {
          if (!listeDegistir(p.id)) bildir(`Tercih taslağın dolu (${TERCIH_SINIRI} okul). Yeni okul eklemek için önce birini çıkar.`);
          else bildir(listede ? `${p.ad} taslaktan çıkarıldı.` : `${p.ad} tercih taslağına eklendi.`);
        }}>
        {listede ? <Check size={18} aria-hidden /> : <Plus size={18} aria-hidden />}{listede ? "Listede" : "Listeye ekle"}
      </button>
      <button className={`dugme-sade ${boy} ${kiyasta ? "border-teal-koyu text-teal-koyu" : ""}`} aria-pressed={kiyasta}
        onClick={() => {
          if (!kiyasDegistir(p.id)) bildir(`En fazla ${KIYAS_SINIRI} okulu karşılaştırabilirsin.`);
          else bildir(kiyasta ? `${p.ad} karşılaştırmadan çıkarıldı.` : `${p.ad} karşılaştırmaya eklendi.`);
        }}>
        <Columns3 size={18} aria-hidden />{kiyasta ? "Kıyasta" : "Kıyasla"}
      </button>
    </>
  );
}

export function OkulKarti({ p, ac, aralikta, bildir }: { p: Program; ac: () => void; aralikta?: boolean; bildir: (m: string) => void }) {
  return (
    <li className="relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_2px_12px_rgb(35_49_47/0.08)] transition-shadow hover:shadow-[0_4px_20px_rgb(35_49_47/0.14)]">
      <span aria-hidden className={`absolute inset-y-0 left-0 w-1.5 ${TUR_NOKTA[p.tur]}`} />
      <div className="flex-1 p-4 pl-5">
        <div className="flex items-center justify-between gap-2">
          <TurRozeti tur={p.tur} />
          {aralikta && <span className="rounded-full bg-teal-acik px-2.5 py-0.5 text-sm font-semibold text-teal-koyu">Aralığında</span>}
        </div>
        <h3 className="mt-1 font-baslik text-lg leading-snug font-semibold">
          {/* Başlık düğmesi tüm kartı kaplar; alttaki düğmeler z-10 ile üstte kalır */}
          <button className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:outline-3 focus-visible:after:outline-gunes" onClick={ac}>{p.ad}</button>
        </h3>
        <p className="text-[15px] text-soluk">{yer(p)}</p>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-krem px-1 py-2"><dt className="text-sm text-soluk">Taban</dt><dd className="font-baslik font-semibold tabular-nums">{puanYaz(p.taban)}</dd></div>
          <div className="rounded-xl bg-krem px-1 py-2"><dt className="text-sm text-soluk">Yüzdelik ≈</dt><dd className="font-baslik font-semibold tabular-nums">{p.taban == null ? "—" : yuzdeYaz(yuzdelik(p.taban))}</dd></div>
          <div className="rounded-xl bg-krem px-1 py-2"><dt className="text-sm text-soluk">Boş yer</dt><dd className="font-baslik font-semibold tabular-nums">{p.bosKontenjan ?? "—"}</dd></div>
        </dl>
        <p className="mt-2 text-[15px]">{[p.dil, p.hazirlik ? "Hazırlık sınıfı var" : null].filter(Boolean).join(" · ") || "—"}</p>
      </div>
      <div className="relative z-10 flex gap-2 border-t border-cizgi p-2">
        <OkulDugmeleri p={p} bildir={bildir} />
      </div>
    </li>
  );
}

export function KartIskeleti() {
  return (
    <li aria-hidden className="h-64 animate-pulse rounded-2xl bg-white p-4 shadow-sm">
      <div className="h-4 w-20 rounded bg-cizgi" /><div className="mt-3 h-6 w-3/4 rounded bg-cizgi" /><div className="mt-2 h-4 w-1/2 rounded bg-cizgi" />
      <div className="mt-4 grid grid-cols-3 gap-2"><div className="h-14 rounded-xl bg-krem" /><div className="h-14 rounded-xl bg-krem" /><div className="h-14 rounded-xl bg-krem" /></div>
    </li>
  );
}
