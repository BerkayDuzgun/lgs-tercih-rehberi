"use client";
import { Check, Plus, X } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { yuzdelik, yuzdeliktenPuan } from "@/lib/hesap";
import { TURLER, baslik, puanYaz, yuzdeYaz, type Program } from "@/lib/okul";
import { KIYAS_SINIRI, TERCIH_SINIRI, kiyasDegistir, listeDegistir, useKiyas, useListe, usePuan, useYuzdelik } from "@/lib/store";
import { useOkulVerisi } from "./okulYardim";

type Satir = { ad: string; deger: (p: Program) => ReactNode; not?: string; enIyi?: (p: Program) => number | null };

const SATIRLAR: Satir[] = [
  { ad: "Okul türü", deger: (p) => p.turAdi },
  { ad: "İl / ilçe", deger: (p) => `${baslik(p.il)} / ${baslik(p.ilce)}` },
  { ad: "Taban (emsal) puan", deger: (p) => puanYaz(p.taban), not: "Nakillerle güncellenir; çizgi, tabanın oluşmadığını gösterir.", enIyi: (p) => p.taban },
  { ad: "Yaklaşık yüzdelik", deger: (p) => (p.taban == null ? "—" : yuzdeYaz(yuzdelik(p.taban))), not: "Tabandan 2026 dağılımıyla hesaplanır; resmî değildir." },
  { ad: "Güncel boş kontenjan", deger: (p) => p.bosKontenjan ?? "—", not: "e-Okul'daki şu anki boş yer; toplam kontenjan değildir.", enIyi: (p) => p.bosKontenjan },
  { ad: "Hazırlık sınıfı", deger: (p) => (p.hazirlik ? "Var" : "Yok") },
  { ad: "Yabancı dil", deger: (p) => p.dil ?? "—" },
  { ad: "Alan", deger: (p) => p.alan ?? "—" },
  { ad: "Pansiyon", deger: () => "Bu kaynakta yok", not: "Pansiyon durumunu okulun kendisinden veya MEB duyurularından öğren." },
  { ad: "Kurum kodu", deger: (p) => p.kod },
];

export function Karsilastirma() {
  const kiyas = useKiyas(), liste = useListe(), puanKayit = usePuan(), dilim = useYuzdelik();
  const puan = puanKayit ?? (dilim != null ? yuzdeliktenPuan(dilim) : null);
  const { veri, hata } = useOkulVerisi();
  const okullar = kiyas.map((id) => ({ id, p: veri?.harita.get(id) }));
  const eklenebilir = liste.filter((id) => !kiyas.includes(id)).map((id) => veri?.harita.get(id)).filter((p): p is Program => !!p);
  const sutun = kiyas.length === 3 ? "grid-cols-3" : kiyas.length === 2 ? "grid-cols-2" : "grid-cols-1";

  return (
    <>
      {hata && <p role="alert" className="kutu mb-4">Okul bilgileri yüklenemedi; sayfayı yenile.</p>}
      {kiyas.length < 2 && (
        <div className="kutu">
          <h2 className="font-baslik text-xl font-semibold">{kiyas.length ? "Bir okul daha seç" : "Karşılaştırılacak okul yok"}</h2>
          <p className="mt-2 text-soluk">Yan yana görmek için 2 ya da {KIYAS_SINIRI} okul seç. Okul kartlarındaki “Kıyasla” düğmesini kullanabilir veya aşağıdan tercih taslağındaki okulları ekleyebilirsin.</p>
          <Link className="dugme-ana mt-4" href="/okullar/">Okul ara</Link>
        </div>
      )}

      {kiyas.length > 0 && (
        <section aria-label="Karşılaştırma tablosu" className="mt-4 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className={`grid ${sutun} gap-px bg-cizgi`}>
            {okullar.map(({ id, p }) => (
              <div key={id} className="relative flex min-w-0 flex-col bg-white p-3 pt-4 md:p-4">
                <span aria-hidden className={`absolute inset-x-0 top-0 h-1.5 ${p ? TURLER[p.tur].zemin : "bg-cizgi"}`} />
                {p ? <>
                  <p className={`text-sm font-semibold ${TURLER[p.tur].renk}`}>{TURLER[p.tur].kisa}</p>
                  <h2 className="font-baslik text-base leading-snug font-semibold break-words hyphens-auto md:text-lg">{p.ad}</h2>
                </> : <p className="text-[15px]">{veri || hata ? `${id}: bilgi bulunamadı` : "Yükleniyor…"}</p>}
                <div className="mt-auto flex flex-col gap-1 pt-3 sm:flex-row">
                  {p && <button className="dugme-sade w-full px-2 text-sm sm:w-auto sm:flex-1" aria-pressed={liste.includes(id)}
                    disabled={!liste.includes(id) && liste.length >= TERCIH_SINIRI} onClick={() => listeDegistir(id)}>
                    {liste.includes(id) ? <Check size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
                    <span>{liste.includes(id) ? "Listede" : "Listeye"}</span></button>}
                  <button className="dugme w-full px-0 sm:w-11" onClick={() => kiyasDegistir(id)} aria-label={`${p?.ad ?? id} okulunu karşılaştırmadan çıkar`}><X size={20} /></button>
                </div>
              </div>
            ))}
          </div>
          <dl>
            {SATIRLAR.map((s) => {
              const sayilar = okullar.map(({ p }) => (p && s.enIyi ? s.enIyi(p) : null));
              const enb = kiyas.length > 1 && s.enIyi && sayilar.filter((x) => x != null).length > 1 ? Math.max(...sayilar.filter((x): x is number => x != null)) : null;
              return (
                <div key={s.ad} className="border-t border-cizgi">
                  <dt className="bg-krem px-3 py-2 text-sm font-semibold text-soluk md:px-4">{s.ad}{s.not && <span className="block font-normal">{s.not}</span>}</dt>
                  <div className={`grid ${sutun} gap-px bg-cizgi`}>
                    {okullar.map(({ id, p }, i) => (
                      <dd key={id} className={`min-w-0 bg-white px-3 py-2 break-words hyphens-auto md:px-4 ${enb != null && sayilar[i] === enb ? "font-bold text-teal-koyu" : ""}`}>
                        {p ? s.deger(p) : "—"}
                      </dd>
                    ))}
                  </div>
                </div>
              );
            })}
            {puan != null && (
              <div className="border-t border-cizgi">
                <dt className="bg-krem px-3 py-2 text-sm font-semibold text-soluk md:px-4">Puanınla ({puanKayit == null ? "≈" : ""}{puanYaz(puan)}) fark</dt>
                <div className={`grid ${sutun} gap-px bg-cizgi`}>
                  {okullar.map(({ id, p }) => (
                    <dd key={id} className="min-w-0 bg-white px-3 py-2 md:px-4">
                      {p?.taban == null ? "—" : puan >= p.taban
                        ? <span className="text-teal-koyu">+{puanYaz(puan - p.taban)}</span>
                        : <span className="text-gunes">−{puanYaz(p.taban - puan)}</span>}
                    </dd>
                  ))}
                </div>
              </div>
            )}
          </dl>
        </section>
      )}

      {kiyas.length < KIYAS_SINIRI && eklenebilir.length > 0 && (
        <section className="mt-6">
          <h2 className="font-baslik text-lg font-semibold">Tercih taslağından ekle</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {eklenebilir.map((p) => (
              <li key={p.id} className="min-w-0 max-w-full">
                <button className="secim max-w-full text-left" onClick={() => kiyasDegistir(p.id)}>
                  <Plus size={16} aria-hidden className="shrink-0" /><span className="truncate">{p.ad}</span></button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="mt-6 text-[15px] text-soluk">Kalın yazılan değer, o satırdaki en yüksek değerdir; yüksek taban daha iyi okul demek değildir. Ulaşım, okulun programı ve çocuğunun ilgisi de en az puan kadar önemlidir.</p>
    </>
  );
}
