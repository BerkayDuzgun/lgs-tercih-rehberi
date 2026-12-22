"use client";
import type { Siralama } from "@/lib/arama";
import { baslik, puanYaz, yuzdeYaz } from "@/lib/bicim";
import { TURLER, type Program } from "@/lib/okul";
import { okulDilimi, yon } from "@/lib/yon";
import { ListeDugmesi, TurNoktasi, YonEtiketi } from "./OkulKarti";
import { BOS_YOK, alanYaz } from "./okulYardim";

/** genis: yalnız sm ve üstünde ayrı sütun. ikiz: sıralaması başka sütunla aynı (Dilim = Taban tersi); ok yalnız asıl sütunda görünür */
type Sutun = { ad: string; artan: Siralama; azalan: Siralama; ilk: Siralama; sag?: boolean; genis?: boolean; orta?: boolean; ikiz?: boolean };
/** Başlığa tıklayınca sıralanır; ikinci tıklama yönü çevirir. Dilim, tabanın tersidir. */
const SUTUNLAR: Sutun[] = [
  { ad: "Okul", artan: "ad", azalan: "ad-ters", ilk: "ad" },
  { ad: "İlçe / il", artan: "yer", azalan: "yer", ilk: "yer", orta: true },
  { ad: "Taban", artan: "taban-artan", azalan: "taban", ilk: "taban", sag: true },
  { ad: "≈ Dilim", artan: "taban", azalan: "taban-artan", ilk: "taban", sag: true, genis: true, ikiz: true },
  { ad: "Boş yer", artan: "kontenjan-artan", azalan: "kontenjan", ilk: "kontenjan", sag: true, genis: true },
];

export function OkulTablosu({ liste, sira, sirala, ac, dilim, bildir }: {
  liste: Program[]; sira: Siralama; sirala: (s: Siralama) => void; ac: (p: Program) => void; dilim: number | null; bildir: (m: string) => void;
}) {
  return (
    <div className="overflow-x-auto border border-cizgi bg-yuzey">
      <table className="w-full border-collapse text-[15px]">
        <caption className="sr-only">Okullar; sütun başlığına basarak sırala</caption>
        <thead>
          <tr className="border-b-2 border-murekkep text-left">
            {SUTUNLAR.map((s) => {
              const gercek = sira === s.artan ? "ascending" : sira === s.azalan ? "descending" : undefined;
              const etkin = s.ikiz ? undefined : gercek;
              const yeni = gercek ? (sira === s.artan && s.artan !== s.azalan ? s.azalan : s.artan) : s.ilk;
              return (
                <th key={s.ad} scope="col" aria-sort={etkin ?? "none"} className={`p-0 ${s.sag ? "text-right" : ""} ${s.genis ? "hidden sm:table-cell" : s.orta ? "hidden xl:table-cell" : ""} ${s.ad === "Okul" ? "min-w-36 sm:min-w-44" : ""}`}>
                  <button className={`etiket inline-flex min-h-11 w-full items-center gap-1 px-3 whitespace-nowrap hover:text-murekkep ${s.sag ? "justify-end" : ""} ${etkin ? "text-murekkep" : ""}`} onClick={() => sirala(yeni)}>
                    {s.ad}<span aria-hidden className="w-3">{etkin === "ascending" ? "↑" : etkin === "descending" ? "↓" : ""}</span>
                  </button>
                </th>
              );
            })}
            {dilim != null && <th scope="col" className="etiket hidden px-2 lg:table-cell">Yön</th>}
            <th scope="col" className="etiket px-1 text-center"><span className="sr-only">Tercih listesi</span><span aria-hidden>Liste</span></th>
          </tr>
        </thead>
        <tbody>
          {liste.map((p) => {
            const od = okulDilimi(p);
            return (
              <tr key={p.id} className="cursor-pointer border-b border-cizgi transition-colors duration-150 last:border-0 hover:bg-cam-acik/60" onClick={() => ac(p)}>
                <td className={`border-l-4 px-3 py-2 ${TURLER[p.tur].serit}`}>
                  <button className="min-h-11 text-left font-semibold hover:text-cam" onClick={(e) => { e.stopPropagation(); ac(p); }}>{p.ad}</button>
                  <span className="flex items-center gap-1.5 text-sm text-soluk"><TurNoktasi tur={p.tur} />{TURLER[p.tur].kisa}{p.hazirlik ? " · hazırlıklı" : ""}{p.dil ? ` · ${p.dil}` : ""}</span>
                  {p.alan && <span className="block text-sm text-murekkep">{alanYaz(p.alan)}</span>}
                  <span className="block text-sm text-soluk xl:hidden">{baslik(p.ilce)} / {baslik(p.il)}</span>
                  {dilim != null && <span className="mt-1 block lg:hidden"><YonEtiketi y={yon(p, dilim)} /></span>}
                </td>
                <td className="hidden px-3 py-2 text-soluk xl:table-cell">{baslik(p.ilce)} / {baslik(p.il)}</td>
                <td className="sayi px-3 py-2 text-right align-top font-semibold sm:align-middle">{puanYaz(p.taban)}
                  {od != null && <span className="block text-sm font-normal text-soluk sm:hidden">≈ {yuzdeYaz(od)}</span>}
                  {p.bosKontenjan === 0
                    ? <span className="block text-sm leading-tight font-normal text-soluk sm:hidden">{BOS_YOK}</span>
                    : <span className="block text-sm font-normal whitespace-nowrap text-soluk sm:hidden">boş yer {p.bosKontenjan ?? "—"}</span>}
                </td>
                <td className="sayi hidden px-3 py-2 text-right sm:table-cell">{od == null ? "—" : yuzdeYaz(od)}</td>
                <td className="sayi hidden px-3 py-2 text-right sm:table-cell">{p.bosKontenjan ?? "—"}{p.bosKontenjan === 0 && <span className="block text-xs font-normal text-soluk">şu an yok</span>}</td>
                {dilim != null && <td className="hidden px-2 py-2 lg:table-cell"><YonEtiketi y={yon(p, dilim)} /></td>}
                <td className="px-1 py-2 text-center align-top sm:align-middle"><ListeDugmesi p={p} bildir={bildir} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
