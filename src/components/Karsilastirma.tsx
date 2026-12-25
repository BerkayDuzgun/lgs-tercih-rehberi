"use client";
import { okulKaynakNotu } from "@/lib/kaynakNotu";
import { Check, Plus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { baslik, puanYaz, sayiYaz, yuzdeYaz } from "@/lib/bicim";
import { TURLER, type Program } from "@/lib/okul";
import { KIYAS_SINIRI, TERCIH_SINIRI, kiyasDegistir, listeDegistir, useBozukKayit, useKiyas, useListe, usePuan, useYuzdelik } from "@/lib/store";
import { okulDilimi, yon } from "@/lib/yon";
import { alanYaz, bosYerYaz, useOkulVerisi } from "./okulYardim";
import { YonEtiketi } from "./OkulKarti";
import { EGRI_YILI } from "@/lib/yil";

type Satir = { ad: string; deger: (p: Program) => ReactNode; not?: string; enIyi?: (p: Program) => number | null; sayi?: boolean };

const SATIRLAR: Satir[] = [
  { ad: "Okul türü", deger: (p) => p.turAdi },
  { ad: "İl / ilçe", deger: (p) => `${baslik(p.il)} / ${baslik(p.ilce)}` },
  { ad: "Taban (emsal) puan", deger: (p) => puanYaz(p.taban), sayi: true, not: "Nakillerle güncellenir; çizgi, tabanın oluşmadığını gösterir.", enIyi: (p) => p.taban },
  { ad: "Yaklaşık dilim", deger: (p) => (p.taban == null ? "—" : `≈ ${yuzdeYaz(okulDilimi(p))}`), sayi: true, not: `Tabandan ${EGRI_YILI} dağılımıyla hesaplanır; resmî değildir.` },
  { ad: "Güncel boş yer", deger: (p) => bosYerYaz(p.bosKontenjan), sayi: true, not: "e-Okul'daki şu anki boş yer; toplam kontenjan değildir.", enIyi: (p) => p.bosKontenjan },
  { ad: "Hazırlık sınıfı", deger: (p) => (p.hazirlik ? "Var" : "Yok") },
  { ad: "Yabancı dil", deger: (p) => p.dil ?? "—" },
  { ad: "Alan", deger: (p) => alanYaz(p.alan) ?? "—" },
  { ad: "Pansiyon", deger: () => "Bilinmiyor", not: "Pansiyon durumunu okulun kendisinden veya MEB duyurularından öğren." },
  { ad: "Kurum kodu", deger: (p) => p.kod, sayi: true },
];

/** @param kaynak veri kaynağının adı (sunucuda okunur: not, veri inmeden de görünür) */
export function Karsilastirma({ kaynak, okundu }: { kaynak: string; okundu?: string }) {
  const kiyas = useKiyas(), liste = useListe(), puan = usePuan(), dilim = useYuzdelik();
  const bozuk = useBozukKayit("kiyas");
  // Karşılaştırma da taslak da boşsa okul verisi (büyük JSON) hiç indirilmez
  const { veri, hata } = useOkulVerisi(kiyas.length > 0 || liste.length > 0);
  const okullar = kiyas.map((id) => ({ id, p: veri?.harita.get(id) }));
  const eklenebilir = liste.filter((id) => !kiyas.includes(id)).map((id) => veri?.harita.get(id)).filter((p): p is Program => !!p);
  const sutun = kiyas.length === 3 ? "grid-cols-3" : kiyas.length === 2 ? "grid-cols-2" : "grid-cols-1";
  // Okul kartları ekrandan çıkınca satırların üstünde okul adları yapışkan şeritte kalır (hangi sütun hangi okul)
  const basRef = useRef<HTMLDivElement>(null);
  const [adSeridi, setAdSeridi] = useState(false);
  useEffect(() => {
    const el = basRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([g]) => setAdSeridi(!!g && !g.isIntersecting && g.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [kiyas.length]);

  const satirlar: Satir[] = [
    ...SATIRLAR.slice(0, 4),
    ...(dilim != null ? [{
      ad: "Yön", not: "e-Okul'daki güncel tabana göre yön göstergesi; tahmin değildir.",
      deger: (p: Program) => { const y = yon(p, dilim); return y ? <YonEtiketi y={y} /> : "—"; },
    }] : []),
    ...(puan != null ? [{
      ad: `Puanınla (${puanYaz(puan)}) fark`, sayi: true,
      deger: (p: Program) => (p.taban == null ? "—" : puan >= p.taban ? `+${puanYaz(puan - p.taban)}` : `−${puanYaz(p.taban - puan)}`),
    }] : []),
    ...SATIRLAR.slice(4),
  ];

  return (
    <>
      {hata && <p role="alert" className="mb-4 border-l-2 border-terra-koyu pl-4">Okul bilgileri yüklenemedi; sayfayı yenile.</p>}
      {bozuk && <p role="status" data-testid="bozuk-kayit" className="mb-4 border-l-2 border-terra-koyu pl-4">Bu cihazdaki karşılaştırma kaydı okunamadı (eski sürümden kalmış ya da bozulmuş); boş başlıyoruz.</p>}
      {kiyas.length < 2 && (
        <div className="border border-l-4 border-cizgi border-l-cizgi-koyu bg-yuzey py-5 pr-4 pl-5">
          <h2 className="text-xl font-semibold">{kiyas.length ? "Bir okul daha seç" : "Karşılaştırılacak okul yok"}</h2>
          <p className="mt-2 text-soluk">Yan yana görmek için 2 ya da {KIYAS_SINIRI} okul seç. Okul kartlarındaki “Kıyasla” düğmesini kullanabilir veya aşağıdan tercih taslağındaki okulları ekleyebilirsin.</p>
          <Link className="dugme-ana mt-4" href="/">Lise ara</Link>
        </div>
      )}

      {kiyas.length > 0 && (
        <section aria-label="Karşılaştırma tablosu" className="mt-4 border border-cizgi bg-yuzey">
          <div ref={basRef} className={`grid ${sutun} gap-px bg-cizgi`}>
            {okullar.map(({ id, p }) => {
              return (
              <div key={id} className={`giris-anim flex min-w-0 flex-col border-l-4 [overflow-wrap:anywhere] bg-yuzey p-2.5 sm:p-3 md:p-4 ${p ? TURLER[p.tur].serit : "border-l-cizgi-koyu"}`}>
                {p ? <>
                  <p className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-murekkep"><span aria-hidden="true" className={`inline-block size-2 shrink-0 rounded-full ${TURLER[p.tur].zemin}`} />{TURLER[p.tur].kisa}</p>
                  <h2 className="mt-0.5 text-base leading-snug font-semibold break-words hyphens-auto md:text-lg">{p.ad}</h2>
                </> : <p className="text-[15px]">{veri || hata ? `${id}: bilgi bulunamadı` : "Yükleniyor…"}</p>}
                <div className="mt-auto flex flex-col gap-1 pt-3 sm:flex-row">
                  {p && <button type="button" className="dugme-sade w-full px-2 text-sm sm:w-auto sm:flex-1" aria-pressed={liste.includes(id)}
                    disabled={!liste.includes(id) && liste.length >= TERCIH_SINIRI} onClick={() => listeDegistir(id)}
                    >
                    {liste.includes(id) ? <Check size={18} aria-hidden className="max-[420px]:hidden" /> : <Plus size={18} aria-hidden className="max-[420px]:hidden" />}
                    <span className="whitespace-nowrap">{liste.includes(id) ? "Tercihte" : "Tercihe"}</span><span className="sr-only">{liste.includes(id) ? `: ${p.ad} tercih listende (listeden çıkarmak için bas)` : ` ekle: ${p.ad}`}</span></button>}
                  <button type="button" className="dugme w-full px-0 sm:w-11" onClick={() => kiyasDegistir(id)} aria-label={`${p?.ad ?? id} okulunu karşılaştırmadan çıkar`}><X size={20} /></button>
                </div>
              </div>
              );
            })}
          </div>
          {/* Yer kaplamaz (h-0); görünürken satırların üstüne biner. Ekran okuyucu adları zaten sütun başlarında okur. */}
          <div className="sticky top-0 z-10 h-0" aria-hidden="true">
            {adSeridi && (
              <div className={`grid ${sutun} gap-px border-b border-cizgi bg-cizgi shadow-md`} data-testid="kiyas-ad-seridi">
                {okullar.map(({ id, p }) => (
                  <p key={id} className={`min-w-0 border-l-4 bg-yuzey px-2.5 py-1.5 text-[13px] leading-tight font-semibold break-words sm:px-3 md:px-4 ${p ? TURLER[p.tur].serit : "border-l-cizgi-koyu"}`}>
                    {/* Kırpma iç öğede: dolgulu öğede line-clamp, 3. satırın üst kısmını alt dolguda gösteriyordu */}
                    <span className="line-clamp-2">{p?.ad ?? id}</span>
                  </p>
                ))}
              </div>
            )}
          </div>
          <dl>
            {satirlar.map((s) => {
              const sayilar = okullar.map(({ p }) => (p && s.enIyi ? s.enIyi(p) : null));
              const dolu = sayilar.filter((x): x is number => x != null);
              const enb = kiyas.length > 1 && s.enIyi && dolu.length > 1 ? Math.max(...dolu) : null;
              return (
                <div key={s.ad} className={`grid ${sutun} gap-px border-t border-cizgi bg-cizgi`}>
                  <dt className="col-span-full bg-krem px-2.5 py-2 sm:px-3 md:px-4">
                    <span className="etiket">{s.ad}</span>
                    {s.not && <span className="mt-0.5 block text-sm text-soluk">{s.not}</span>}
                  </dt>
                    {okullar.map(({ id, p }, i) => (
                      <dd key={id} className={`min-w-0 bg-yuzey px-2.5 py-2 text-[15px] break-words hyphens-auto sm:px-3 md:px-4 ${s.sayi ? "sayi" : ""} ${enb != null && sayilar[i] === enb ? "font-bold text-cam" : ""}`}>
                        {p ? s.deger(p) : "—"}
                      </dd>
                    ))}
                </div>
              );
            })}
          </dl>
        </section>
      )}

      {kiyas.length < KIYAS_SINIRI && eklenebilir.length > 0 && (
        <section aria-labelledby="taslaktan" className="mt-8 border-t border-cizgi pt-4">
          <h2 id="taslaktan" className="etiket">Tercih taslağından ekle</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {eklenebilir.map((p) => (
              <li key={p.id} className="min-w-0">
                <button type="button" className="flex min-h-11 w-full items-center gap-2 border border-cizgi bg-yuzey px-3 py-2 text-left text-[15px] transition-colors duration-200 hover:border-cam" onClick={() => kiyasDegistir(p.id)}>
                  <Plus size={16} aria-hidden className="shrink-0" />
                  <span className="min-w-0 flex-1 break-words">{p.ad}</span>
                  <span className="flex shrink-0 items-center gap-1.5 text-sm text-soluk"><span aria-hidden="true" className={`inline-block size-2 rounded-full ${TURLER[p.tur].zemin}`} />{TURLER[p.tur].kisa}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="mt-6 text-[15px] text-soluk">Çam renkli kalın değer, o satırdaki en yüksek taban ya da en çok boş kontenjandır; yüksek taban daha iyi okul demek değildir. Ulaşım, okulun programı ve senin ilgi alanın da en az puan kadar önemlidir.</p>
      <p className="mt-2 text-sm text-soluk" data-testid="kiyas-kaynak">{okulKaynakNotu(kaynak, okundu)} Taban, e-Okul&apos;daki güncel emsal puandır; “boş yer” güncel boş kontenjandır, toplam kontenjan değildir. Dilim, {EGRI_YILI} puan–yüzdelik eğrisiyle tabandan yaklaşık hesaplanır.</p>
    </>
  );
}
