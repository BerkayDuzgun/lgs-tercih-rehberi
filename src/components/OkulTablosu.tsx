"use client";
import type { Siralama } from "@/lib/arama";
import { baslik, puanYaz, yuzdeYaz } from "@/lib/bicim";
import { TURLER, type Program } from "@/lib/okul";
import { okulDilimi, yon } from "@/lib/yon";
import { TurNoktasi, YonEtiketi } from "./OkulKarti";

type Sutun = { ad: string; artan: Siralama; azalan: Siralama; ilk: Siralama; sag?: boolean; genis?: boolean };
/** Başlığa tıklayınca sıralanır; ikinci tıklama yönü çevirir. Dilim, tabanın tersidir. */
const SUTUNLAR: Sutun[] = [
  { ad: "Okul", artan: "ad", azalan: "ad-ters", ilk: "ad" },
  { ad: "İlçe / il", artan: "yer", azalan: "yer", ilk: "yer", genis: true },
  { ad: "Taban", artan: "taban-artan", azalan: "taban", ilk: "taban", sag: true },
  { ad: "≈ Dilim", artan: "taban", azalan: "taban-artan", ilk: "taban", sag: true },
  { ad: "Boş yer", artan: "kontenjan-artan", azalan: "kontenjan", ilk: "kontenjan", sag: true },
];

export function OkulTablosu({ liste, sira, sirala, ac, dilim }: {
  liste: Program[]; sira: Siralama; sirala: (s: Siralama) => void; ac: (p: Program) => void; dilim: number | null;
}) {
  return (
    <div className="overflow-x-auto border border-cizgi bg-yuzey">
      <table className="w-full min-w-[30rem] border-collapse text-[15px] sm:min-w-[34rem]">
        <caption className="sr-only">Okullar; sütun başlığına basarak sırala</caption>
        <thead>
          <tr className="border-b-2 border-murekkep text-left">
            {SUTUNLAR.map((s) => {
              const etkin = sira === s.artan ? "ascending" : sira === s.azalan ? "descending" : undefined;
              const yeni = etkin ? (sira === s.artan && s.artan !== s.azalan ? s.azalan : s.artan) : s.ilk;
              return (
                <th key={s.ad} scope="col" aria-sort={etkin ?? "none"} className={`p-0 ${s.sag ? "text-right" : ""} ${s.genis ? "hidden sm:table-cell" : ""} ${s.ad === "Okul" ? "min-w-44" : ""}`}>
                  <button className={`etiket inline-flex min-h-11 w-full items-center gap-1 px-3 hover:text-murekkep ${s.sag ? "justify-end" : ""} ${etkin ? "text-murekkep" : ""}`} onClick={() => sirala(yeni)}>
                    {s.ad}<span aria-hidden className="w-3">{etkin === "ascending" ? "↑" : etkin === "descending" ? "↓" : ""}</span>
                  </button>
                </th>
              );
            })}
            {dilim != null && <th scope="col" className="etiket px-3">Yön</th>}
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
                  <span className="block text-sm text-soluk sm:hidden">{baslik(p.ilce)} / {baslik(p.il)}</span>
                </td>
                <td className="hidden px-3 py-2 text-soluk sm:table-cell">{baslik(p.ilce)} / {baslik(p.il)}</td>
                <td className="sayi px-3 py-2 text-right font-semibold">{puanYaz(p.taban)}</td>
                <td className="sayi px-3 py-2 text-right">{od == null ? "—" : yuzdeYaz(od)}</td>
                <td className="sayi px-3 py-2 text-right">{p.bosKontenjan ?? "—"}</td>
                {dilim != null && <td className="px-3 py-2"><YonEtiketi y={yon(p, dilim)} /></td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
