"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Arama, Hazirlik } from "@/lib/arama";
import { baslik } from "@/lib/bicim";
import { TURLER, type OkulTuru, type Program } from "@/lib/okul";
import { YONLER, YON_SIRASI, yon } from "@/lib/yon";
import { TurNoktasi } from "./OkulKarti";

const TUR_SIRASI: OkulTuru[] = ["fen", "sosyal", "anadolu", "imam-hatip", "mesleki", "diger"];
const HAZIRLIK: [Hazirlik, string][] = [["hepsi", "Fark etmez"], ["var", "Var"], ["yok", "Yok"]];

const ac = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
function say<T>(l: Program[], f: (p: Program) => T) {
  const m = new Map<T, number>();
  for (const p of l) { const k = f(p); m.set(k, (m.get(k) ?? 0) + 1); }
  return m;
}

function Grup({ baslik: b, children, not }: { baslik: string; children: ReactNode; not?: string }) {
  return (
    <fieldset className="border-t border-cizgi py-4 first:border-0 first:pt-0">
      <legend className="etiket float-left mb-2 w-full">{b}</legend>
      <div className="clear-both flex flex-wrap gap-2">{children}</div>
      {not && <p className="mt-2 text-sm text-soluk">{not}</p>}
    </fieldset>
  );
}
const Sayi = ({ n }: { n: number | undefined }) => <span className="sayi text-[13px] opacity-70">{n ?? 0}</span>;

/** İlçe sayıları seçili ildeki toplamlardır; tür ve dil sayıları ilçe seçiliyse o ilçelerdekiler; yön sayıları yonKumesi'nden (yön süzgeci hariç tüm süzgeçler) */
export function Filtreler({ d, set, ildeki, yonKumesi }: { d: Arama; set: (p: Partial<Arama>) => void; ildeki: Program[]; yonKumesi: Program[] }) {
  const secili = d.ilce.length ? ildeki.filter((p) => d.ilce.includes(p.ilce)) : ildeki;
  const turSay = say(secili, (p) => p.tur), dilSay = say(secili, (p) => p.dil), ilceSay = say(ildeki, (p) => p.ilce);
  const yonSay = say(yonKumesi, (p) => yon(p, d.dilim));
  const diller = [...new Set([...dilSay.keys(), ...d.dil])].filter((x): x is string => !!x).sort((a, b) => (dilSay.get(b) ?? 0) - (dilSay.get(a) ?? 0));
  const ilceler = [...ilceSay.keys()].sort((a, b) => a.localeCompare(b, "tr"));
  return (
    <div>
      {/* Okul türü en üstte: telefonda uzun ilçe listesinin altında kalmasın */}
      <Grup baslik="Okul türü">
        {TUR_SIRASI.filter((t) => turSay.has(t) || d.tur.includes(t)).map((t) => (
          <button key={t} className="secim" aria-pressed={d.tur.includes(t)} onClick={() => set({ tur: ac(d.tur, t) })}>
            <TurNoktasi tur={t} />{TURLER[t].kisa}<Sayi n={turSay.get(t)} />
          </button>
        ))}
        <Link prefetch={false} href="/rehber/lise-turleri/" className="inline-flex min-h-11 items-center text-[15px] text-cam underline underline-offset-4">Türler neyle ayrılır?</Link>
      </Grup>
      {d.il ? (
        <Grup baslik={`${baslik(d.il)} ilçeleri`} not={d.ilce.length ? `${d.ilce.length} ilçe seçili` : "Birden çok ilçe seçebilirsin."}>
          {ilceler.map((x) => (
            <button key={x} className="secim" aria-pressed={d.ilce.includes(x)} onClick={() => set({ ilce: ac(d.ilce, x) })}>
              {baslik(x)}<Sayi n={ilceSay.get(x)} />
            </button>
          ))}
        </Grup>
      ) : (
        <Grup baslik="İlçe"><p className="text-[15px] text-soluk">İlçeleri görmek için önce il seç.</p></Grup>
      )}
      {d.dilim != null && (
        <Grup baslik="Yön (dilimine göre)" not="Tahmin değil; okulun e-Okul'daki güncel tabanına göre yön göstergesi.">
          {YON_SIRASI.map((y) => (
            <button key={y} className="secim" aria-pressed={d.yon.includes(y)} onClick={() => set({ yon: ac(d.yon, y) })}>
              {YONLER[y].ad}<Sayi n={yonSay.get(y)} />
            </button>
          ))}
        </Grup>
      )}
      <Grup baslik="Yabancı dil">
        {diller.map((x) => (
          <button key={x} className="secim" aria-pressed={d.dil.includes(x)} onClick={() => set({ dil: ac(d.dil, x) })}>
            {x}<Sayi n={dilSay.get(x)} />
          </button>
        ))}
      </Grup>
      <Grup baslik="Hazırlık sınıfı">
        {HAZIRLIK.map(([k, ad]) => (
          <button key={k} className="secim" aria-pressed={d.hazirlik === k} onClick={() => set({ hazirlik: k })}>{ad}</button>
        ))}
      </Grup>
      <p className="border-t border-cizgi pt-3 text-sm text-soluk">Pansiyon ve toplam kontenjan e-Okul taban listesinde yok; bu yüzden süzgeç yok.{" "}
        <Link prefetch={false} href="/rehber/pansiyonlu-okul-nasil-bulunur/" className="inline-flex min-h-11 items-center text-cam underline underline-offset-4">Pansiyonlu okul nasıl bulunur?</Link></p>
    </div>
  );
}
