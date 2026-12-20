"use client";
import { TURLER, baslik, type OkulTuru, type Program } from "@/lib/okul";
import { aramaGuncelle, type AramaDurumu, type Hazirlik } from "./aramaDurumu";
import { TUR_NOKTA } from "./OkulKarti";

const TUR_SIRASI: OkulTuru[] = ["fen", "sosyal", "anadolu", "imam-hatip", "mesleki", "diger"];
const HAZIRLIK: [Hazirlik, string][] = [["hepsi", "Fark etmez"], ["var", "Hazırlıklı"], ["yok", "Hazırlıksız"]];

const ac = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
const say = <T extends string | null>(l: Program[], f: (p: Program) => T) => {
  const m = new Map<T, number>();
  for (const p of l) m.set(f(p), (m.get(f(p)) ?? 0) + 1);
  return m;
};

function Grup({ baslik: b, children }: { baslik: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-cizgi py-4 first:border-0 first:pt-0">
      <legend className="float-left mb-2 w-full font-baslik font-semibold">{b}</legend>
      <div className="clear-both flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

/** İl içindeki programlar üzerinden tür, dil, hazırlık ve ilçe süzgeçleri (sayılar seçili ildeki toplamdır) */
export function Filtreler({ d, ildeki, il }: { d: AramaDurumu; ildeki: Program[]; il: string | null }) {
  const turSay = say(ildeki, (p) => p.tur), dilSay = say(ildeki, (p) => p.dil), ilceSay = say(ildeki, (p) => p.ilce);
  const diller = [...dilSay.keys()].filter((x): x is string => !!x).sort((a, b) => dilSay.get(b)! - dilSay.get(a)!);
  const ilceler = [...ilceSay.keys()].filter((x): x is string => !!x).sort((a, b) => a.localeCompare(b, "tr"));
  return (
    <div>
      <Grup baslik="Okul türü">
        {TUR_SIRASI.filter((t) => turSay.has(t) || d.turler.includes(t)).map((t) => (
          <button key={t} className="secim" aria-pressed={d.turler.includes(t)} onClick={() => aramaGuncelle({ turler: ac(d.turler, t) })}>
            <i aria-hidden className={`size-3 rounded-full ring-2 ring-white ${TUR_NOKTA[t]}`} />{TURLER[t].kisa}
            <span className="text-sm opacity-75">{turSay.get(t) ?? 0}</span>
          </button>
        ))}
      </Grup>
      {il && ilceler.length > 1 && (
        <Grup baslik={`${baslik(il)} ilçeleri`}>
          {ilceler.map((x) => (
            <button key={x} className="secim" aria-pressed={d.ilceler.includes(x)} onClick={() => aramaGuncelle({ ilceler: ac(d.ilceler, x) })}>
              {baslik(x)}<span className="text-sm opacity-75">{ilceSay.get(x)}</span>
            </button>
          ))}
        </Grup>
      )}
      <Grup baslik="Yabancı dil">
        {diller.map((x) => (
          <button key={x} className="secim" aria-pressed={d.diller.includes(x)} onClick={() => aramaGuncelle({ diller: ac(d.diller, x) })}>
            {x}<span className="text-sm opacity-75">{dilSay.get(x)}</span>
          </button>
        ))}
      </Grup>
      <Grup baslik="Hazırlık sınıfı">
        {HAZIRLIK.map(([k, ad]) => (
          <button key={k} className="secim" aria-pressed={d.hazirlik === k} onClick={() => aramaGuncelle({ hazirlik: k })}>{ad}</button>
        ))}
      </Grup>
      <p className="border-t border-cizgi pt-3 text-sm text-soluk">Pansiyon ve toplam kontenjan bilgisi bu kaynakta yok; bu yüzden süzgeç olarak sunulmuyor.</p>
    </div>
  );
}
