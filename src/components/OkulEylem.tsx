"use client";
import { Check, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { yuzdeYaz } from "@/lib/bicim";
import type { Program } from "@/lib/okul";
import { TERCIH_SINIRI, kiyasDegistir, KIYAS_SINIRI, listeDegistir, useKiyas, useListe, useYuzdelik } from "@/lib/store";
import { YONLER, YON_RENK, yon } from "@/lib/yon";

/** Okul sayfasındaki adalar arasında tek bildirim alanı: düğmeler olay yollar, OkulEylem gösterir */
const OLAY = "lgs-okul-bildir";
const bildir = (m: string) => window.dispatchEvent(new CustomEvent(OLAY, { detail: m }));

function listeyeEkle(p: Program, listede: boolean) {
  if (!listeDegistir(p.id)) bildir(`Tercih taslağın dolu (${TERCIH_SINIRI} okul). Yeni okul için önce birini çıkar.`);
  else bildir(listede ? `${p.ad} listenden çıkarıldı.` : `${p.ad} listene eklendi.`);
}

/** Okul sayfasının başındaki eylem alanı: her program için Listeye ekle / Kıyasla, kayıtlı dilime göre yön ve bildirim */
export function OkulEylem({ l }: { l: Program[] }) {
  const liste = useListe(), kiyas = useKiyas(), dilim = useYuzdelik();
  const [mesaj, setMesaj] = useState("");
  useEffect(() => {
    const f = (e: Event) => setMesaj((e as CustomEvent<string>).detail);
    window.addEventListener(OLAY, f);
    return () => window.removeEventListener(OLAY, f);
  }, []);
  return (
    <section aria-label="Tercih listesi" className="mt-4 rounded-2xl border border-cizgi bg-yuzey px-4 py-3" data-testid="okul-eylem">
      <ul className="divide-y divide-cizgi">
        {l.map((p) => {
          const listede = liste.includes(p.id), kiyasta = kiyas.includes(p.id), y = yon(p, dilim);
          return (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-2">
              {l.length > 1 && <span className="min-w-0 flex-1 basis-40 text-[15px] leading-snug font-medium">{p.turAdi}<small className="block text-sm font-normal text-soluk">{[p.hazirlik ? "hazırlıklı" : null, p.dil].filter(Boolean).join(" · ")}</small></span>}
              <span className="flex flex-1 flex-wrap gap-2 sm:flex-none">
                <button className={`${listede ? "dugme-ana" : "dugme-sade"} flex-1 px-3 whitespace-nowrap`} aria-pressed={listede} onClick={() => listeyeEkle(p, listede)}>
                  {listede ? <Check size={17} aria-hidden /> : <Plus size={17} aria-hidden />}{listede ? "Listede" : "Listeye ekle"}
                </button>
                <button className={`dugme-sade px-3 ${kiyasta ? "border-cam text-cam" : ""}`} aria-pressed={kiyasta}
                  onClick={() => bildir(!kiyasDegistir(p.id) ? `En fazla ${KIYAS_SINIRI} okulu karşılaştırabilirsin.` : kiyasta ? `${p.ad} karşılaştırmadan çıkarıldı.` : `${p.ad} karşılaştırmaya eklendi.`)}>
                  {kiyasta ? "Kıyasta" : "Kıyasla"}
                </button>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-1 text-[15px] text-soluk" data-testid="okul-yon">
        {dilim == null
          ? <>Dilimini hesaplarsan bu okulun sana göre Çok zor, İddialı, Hedef ya da Güçlü ihtimal olduğunu gösteririz. <Link prefetch={false} href="/hesapla/" className="flex min-h-11 w-fit items-center font-medium text-cam underline underline-offset-4">Netlerden dilimi hesapla</Link></>
          : <span className="inline-flex min-h-11 flex-wrap items-center gap-x-2">Kayıtlı dilimin <b className="sayi text-murekkep">{yuzdeYaz(dilim)}</b>:
            {l.length === 1 && (yon(l[0]!, dilim) ? <span className={`border-l-[3px] pl-1.5 font-semibold text-murekkep ${YON_RENK[yon(l[0]!, dilim)!].serit}`}>{YONLER[yon(l[0]!, dilim)!].ad}</span> : "taban oluşmadığı için yön yok")}
            {l.length > 1 && <span>{l.map((p) => yon(p, dilim)).filter(Boolean).map((y) => YONLER[y!].ad).join(", ") || "taban oluşmadığı için yön yok"}</span>}
          </span>}
      </p>
      <p aria-live="polite" className="text-[15px] text-cam" data-testid="okul-bildirim">
        {mesaj && <>{mesaj} <Link prefetch={false} href="/tercihlerim/" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Tercihlerime git</Link></>}
      </p>
    </section>
  );
}

/** Yakın/benzer okul tablolarında satır başı küçük ekleme düğmesi (tabloda görünen program) */
export function SatirEkle({ p }: { p: Program }) {
  const listede = useListe().includes(p.id);
  return (
    <button className={`inline-flex size-11 items-center justify-center rounded-md border ${listede ? "border-cam bg-cam text-white" : "border-cizgi-koyu text-cam"}`}
      aria-pressed={listede} aria-label={`${p.ad} listeye ekle`} onClick={() => listeyeEkle(p, listede)}>
      {listede ? <Check size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
    </button>
  );
}
