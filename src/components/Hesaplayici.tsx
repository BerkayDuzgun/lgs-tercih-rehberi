"use client";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { yaz as kaydet } from "@/lib/store";
import { DERSLER, net, puanHesapla, yuzdelik, yuzdeliktenPuan, type Cevap, type DersId } from "@/lib/hesap";

const BOS = Object.fromEntries(DERSLER.map((d) => [d.id, { d: 0, y: 0 }])) as Record<DersId, Cevap>;
const tr = (n: number, b: number) => n.toLocaleString("tr-TR", { minimumFractionDigits: b, maximumFractionDigits: b });
type Mod = "net" | "puan" | "yuzde";
const MODLAR: [Mod, string][] = [["net", "Netten hesapla"], ["puan", "Puanım var"], ["yuzde", "Yüzdeliğim var"]];
const giris = "min-h-12 w-full rounded-xl border border-cizgi bg-krem px-2 text-center text-lg font-semibold tabular-nums";

export function Hesaplayici() {
  const [mod, setMod] = useState<Mod>("net");
  const [c, setC] = useState(BOS);
  const [metin, setMetin] = useState("");
  const router = useRouter();
  const yaz = (id: DersId, alan: "d" | "y", s: string, soru: number) =>
    setC((x) => {
      const diger = x[id][alan === "d" ? "y" : "d"];
      return { ...x, [id]: { ...x[id], [alan]: Math.min(soru - diger, Number(s.replace(/\D/g, "").slice(0, 2))) } };
    });
  const deger = /^\d+([.,]\d+)?$/.test(metin.trim()) ? Number(metin.trim().replace(",", ".")) : null;
  const gecerli = mod === "net" ? Object.values(c).some((x) => x.d + x.y > 0)
    : deger !== null && (mod === "puan" ? deger >= 100 && deger <= 500 : deger > 0 && deger <= 100);
  const puan = !gecerli ? null : mod === "net" ? puanHesapla(c) : mod === "puan" ? deger! : yuzdeliktenPuan(deger!);
  const dilim = puan === null ? null : mod === "yuzde" ? deger! : yuzdelik(puan);

  return (
    <div className="grid items-start gap-5 md:grid-cols-[1fr_20rem]">
      <div className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
        <div role="group" aria-label="Hesaplama türü" className="mb-5 grid grid-cols-3 gap-2">
          {MODLAR.map(([m, ad]) => (
            <button key={m} aria-pressed={mod === m} onClick={() => { setMod(m); setMetin(""); }}
              className={`min-h-12 rounded-xl px-1 text-sm leading-tight font-semibold md:text-base ${mod === m ? "bg-teal-koyu text-white" : "bg-teal-acik text-teal-koyu"}`}>{ad}</button>))}
        </div>
        {mod === "net" ? <>
          <div className="grid grid-cols-[1fr_4.25rem_4.25rem_3.25rem] gap-2 text-center text-sm text-soluk" aria-hidden><span /><span>Doğru</span><span>Yanlış</span><span>Net</span></div>
          {DERSLER.map((d) => (
            <div key={d.id} className="grid grid-cols-[1fr_4.25rem_4.25rem_3.25rem] items-center gap-2 border-b border-cizgi py-2 last:border-0">
              <span className="leading-tight font-medium">{d.ad}<small className="block text-sm font-normal text-soluk">{d.soru} soru</small></span>
              <input aria-label={`${d.ad} doğru`} inputMode="numeric" className={giris} placeholder="0" value={c[d.id].d || ""} onChange={(e) => yaz(d.id, "d", e.target.value, d.soru)} />
              <input aria-label={`${d.ad} yanlış`} inputMode="numeric" className={giris} placeholder="0" value={c[d.id].y || ""} onChange={(e) => yaz(d.id, "y", e.target.value, d.soru)} />
              <b className="text-center tabular-nums">{tr(net(c[d.id]), 2)}</b>
            </div>))}
          <button className="mt-3 min-h-12 px-2 font-semibold text-teal-koyu underline underline-offset-4" onClick={() => setC(BOS)}>Temizle</button>
        </> : <label className="block font-medium">{mod === "puan" ? "LGS puanı (100–500)" : "Genel yüzdelik dilim (%)"}
          <input className={`${giris} mt-2 min-h-16 text-3xl`} inputMode="decimal" placeholder={mod === "puan" ? "432,50" : "3,45"} value={metin} onChange={(e) => setMetin(e.target.value)} />
          {metin && !gecerli && <span role="alert" className="mt-2 block text-base text-gunes">{mod === "puan" ? "100 ile 500 arasında bir puan yazın." : "0 ile 100 arasında bir yüzdelik yazın."}</span>}
        </label>}
      </div>
      <div aria-live="polite" className="rounded-2xl bg-teal-koyu p-5 text-white md:sticky md:top-6">
        {puan === null || dilim === null ? <p>Sonucu görmek için bilgileri girin.</p> : <>
          <p>Yaklaşık yüzdelik dilim</p>
          <p data-testid="dilim" className="font-baslik text-5xl font-bold tabular-nums">%{tr(dilim, 2)}</p>
          <p className="mt-4">Yaklaşık LGS puanı</p>
          <p data-testid="puan" className="font-baslik text-3xl font-semibold tabular-nums">{tr(puan, 2)}</p>
          <p className="mt-4 text-base">Sınava giren her 100 öğrenciden yaklaşık {Math.max(1, Math.round(dilim))}. sıra civarı.</p>
          <p className="mt-3 rounded-xl bg-gunes-acik p-3 text-base text-murekkep">{mod === "net" ? "Tahmindir. Resmî puanınız bundan farklı çıkabilir." : "2026 dağılımına göre tahmindir."}</p>
          <button className="dugme mt-4 w-full bg-white text-teal-koyu hover:bg-teal-acik" onClick={() => {
            kaydet<number | null>("yuzdelik", Math.round(dilim * 100) / 100);
            kaydet<number | null>("puan", mod === "yuzde" ? null : Math.round(puan * 100) / 100);
            router.push("/okullar/");
          }}><Search size={18} aria-hidden />Bu sonuçla lise ara</button></>}
      </div>
    </div>
  );
}
