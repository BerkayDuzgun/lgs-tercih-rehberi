"use client";
import { AlertTriangle, ArrowDown, ArrowUp, Columns3, Copy, MessageCircle, Printer, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { yuzdelik, yuzdeliktenPuan } from "@/lib/hesap";
import { TURLER, puanYaz, yuzdeYaz, type Program } from "@/lib/okul";
import { okulAlt, useOkulVerisi, yer } from "./okulYardim";
import { KIYAS_SINIRI, TERCIH_SINIRI, kiyasDegistir, listeDegistir, tasi, useKiyas, useListe, usePuan, useYuzdelik, yaz } from "@/lib/store";

/** Okulların tabanları içinde en yüksek %10'un alt sınırı (puanı bilinmeyen kullanıcı için) */
function ustDilim(programlar: Program[]) {
  const t = programlar.map((p) => p.taban).filter((x): x is number => x != null).sort((a, b) => a - b);
  return t.length ? t[Math.floor(t.length * 0.9)]! : null;
}

export function TercihListesi() {
  const liste = useListe(), kiyas = useKiyas(), puanKayit = usePuan(), dilim = useYuzdelik();
  // Puan girilmediyse kayıtlı yüzdelikten 2026 eğrisiyle yaklaşık puan
  const puan = puanKayit ?? (dilim != null ? yuzdeliktenPuan(dilim) : null);
  const { veri, hata } = useOkulVerisi();
  const [durum, setDurum] = useState("");
  const [puanGiris, setPuanGiris] = useState<string | null>(null);
  const okulList = liste.map((id) => ({ id, p: veri?.harita.get(id) }));
  const bilinen = okulList.flatMap((o) => (o.p ? [o.p] : []));

  // Çeşitlilik denetimi: yalnızca bilinen okullarla ve en az 3 tercih varken
  const uyarilar: string[] = [];
  if (bilinen.length >= 3) {
    const turler = new Set(bilinen.map((p) => p.tur));
    if (turler.size === 1) uyarilar.push(`Listendeki okulların hepsi ${TURLER[bilinen[0]!.tur].ad}. Yerleşme şansını artırmak için listene başka türden okullar da eklemeyi düşün.`);
    const tabanli = bilinen.filter((p) => p.taban != null);
    if (tabanli.length >= 3 && tabanli.length === bilinen.length) {
      if (puan != null && tabanli.every((p) => p.taban! > puan))
        uyarilar.push("Listendeki her okulun tabanı senin puanının üstünde. Taban, nakillerle değişse de listenin sonuna tabanı puanının altında kalan birkaç okul eklemek güvenli olur.");
      else if (puan == null && veri) {
        const sinir = ustDilim(veri.d.programlar);
        if (sinir != null && tabanli.every((p) => p.taban! >= sinir))
          uyarilar.push(`Listendeki her okul, sitedeki okulların en yüksek tabanlı %10'luk kesiminde (taban ${puanYaz(sinir)} ve üstü). Puanın bu düzeyde değilse tabanı daha düşük okullar da ekle.`);
      }
    }
  }

  const metin = [
    "LGS tercih taslağım",
    ...okulList.map(({ id, p }, i) => p
      ? `${i + 1}. ${p.ad} (${okulAlt(p)}) – ${yer(p)} · taban ${puanYaz(p.taban)}`
      : `${i + 1}. ${id}`),
    "Bu bir taslaktır; resmî tercih MEB'in açtığı tercih ekranından yapılır.",
  ].join("\n");

  const kopyala = async () => {
    try { await navigator.clipboard.writeText(metin); setDurum("Liste panoya kopyalandı."); }
    catch { setDurum("Tarayıcın kopyalamaya izin vermedi; listeyi elle seçip kopyalayabilirsin."); }
  };
  const puanKaydet = (s: string) => {
    setPuanGiris(s);
    const n = Number(s.replace(",", "."));
    if (s.trim() === "") yaz<number | null>("puan", null);
    else if (Number.isFinite(n) && n >= 100 && n <= 500) { yaz<number | null>("puan", n); yaz<number | null>("yuzdelik", Math.round(yuzdelik(n) * 100) / 100); }
  };

  if (!liste.length) return (
    <div className="kutu mt-6">
      <h2 className="font-baslik text-xl font-semibold">Taslağın henüz boş</h2>
      <p className="mt-2 text-soluk">Okul arama ekranında beğendiğin okulları “Listeye ekle” ile buraya taşı. En fazla {TERCIH_SINIRI} okul ekleyebilirsin; liste yalnızca bu cihazda saklanır.</p>
      <Link className="dugme-ana mt-4" href="/okullar/">Okul ara</Link>
    </div>
  );

  return (
    <>
      <p className="text-soluk"><b className="text-murekkep">{liste.length} / {TERCIH_SINIRI}</b> okul. En çok istediğin okulu en üste koy; yerleştirme sırana göre yapılır.</p>

      <div className="yazdirma kutu mt-4 flex flex-wrap items-end gap-3">
        <label className="min-w-40 flex-1">
          <span className="text-[15px] font-medium">LGS puanın (isteğe bağlı)</span>
          <input className="giris mt-1" inputMode="decimal" placeholder="ör. 432,50"
            value={puanGiris ?? (puanKayit != null ? String(puanKayit).replace(".", ",") : "")} onChange={(e) => puanKaydet(e.target.value)} />
        </label>
        <p className="flex-[2] basis-56 text-[15px] text-soluk">{puanKayit == null && puan != null && <>Şimdilik kayıtlı yüzdelik dilimin (%{String(dilim).replace(".", ",")}) yaklaşık {puanYaz(puan)} puan olarak kullanılıyor. </>}Puanını yazarsan her okulun tabanıyla farkını görürsün. Bilmiyorsan <Link className="font-medium text-teal-koyu underline underline-offset-4" href="/">hesaplayıcıyı</Link> kullan.</p>
      </div>

      {uyarilar.length > 0 && (
        <div role="status" className="mt-4 grid gap-2">
          {uyarilar.map((u) => (
            <p key={u} className="flex gap-3 rounded-2xl bg-gunes-acik p-4 text-[15px]"><AlertTriangle className="mt-0.5 shrink-0 text-gunes" size={20} aria-hidden />{u}</p>
          ))}
        </div>
      )}

      <div className="yazdirma mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <button className="dugme-ana" onClick={() => window.print()}><Printer size={18} aria-hidden />Yazdır / PDF</button>
        <a className="dugme-sade" href={`https://wa.me/?text=${encodeURIComponent(metin)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden />WhatsApp</a>
        <button className="dugme-sade" onClick={kopyala}><Copy size={18} aria-hidden />Kopyala</button>
        <button className="dugme-sade" onClick={() => window.confirm("Taslaktaki bütün okullar silinsin mi?") && yaz("liste", [])}><Trash2 size={18} aria-hidden />Temizle</button>
      </div>
      <p aria-live="polite" className="yazdirma mt-2 min-h-6 text-[15px] text-teal-koyu">{durum}</p>

      {hata && <p role="alert" className="kutu mb-3">Okul bilgileri yüklenemedi; sayfayı yenile. Taslağın silinmedi.</p>}
      {veri && !veri.d.tamam && <p className="mb-3 text-[15px] text-soluk">Okul verisinin okunması sürüyor ({veri.d.okundu}); bazı okulların bilgisi henüz eksik olabilir.</p>}

      <ol className="grid gap-3">
        {okulList.map(({ id, p }, i) => (
          <li key={id} className="relative overflow-hidden rounded-2xl bg-white shadow-sm break-inside-avoid">
            <span aria-hidden className={`absolute inset-y-0 left-0 w-1.5 ${p ? TURLER[p.tur].zemin : "bg-cizgi"}`} />
            <div className="flex gap-3 p-4 pl-5">
              <b className="grid size-10 shrink-0 place-items-center rounded-full bg-teal-acik font-baslik text-lg text-teal-koyu">{i + 1}</b>
              <div className="min-w-0 flex-1">
                {p ? <>
                  <p className="font-baslik text-lg leading-snug font-semibold">{p.ad}</p>
                  <p className={`text-[15px] font-medium ${TURLER[p.tur].renk}`}>{okulAlt(p)}</p>
                  <p className="text-[15px] text-soluk">{yer(p)} · kod {p.kod}</p>
                  <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
                    <div><dt className="inline text-soluk">Taban </dt><dd className="inline font-semibold">{puanYaz(p.taban)}</dd></div>
                    <div><dt className="inline text-soluk">Yüzdelik ≈ </dt><dd className="inline font-semibold">{p.taban == null ? "—" : yuzdeYaz(yuzdelik(p.taban))}</dd></div>
                    <div><dt className="inline text-soluk">Güncel boş kontenjan </dt><dd className="inline font-semibold">{p.bosKontenjan ?? "—"}</dd></div>
                    {puan != null && p.taban != null && (
                      <div><dt className="sr-only">Puanınla fark</dt>
                        <dd className={`inline font-semibold ${puan >= p.taban ? "text-teal-koyu" : "text-gunes"}`}>
                          {puan >= p.taban ? `Puanın ${puanYaz(puan - p.taban)} üstünde` : `Puanın ${puanYaz(p.taban - puan)} altında`}</dd></div>
                    )}
                  </dl>
                </> : veri || hata
                  ? <p>{id} kodlu okulun bilgisi bulunamadı{veri && !veri.d.tamam ? " (veri okuması sürüyor)" : ""}. Listeden çıkarabilirsin.</p>
                  : <div className="h-16 animate-pulse rounded-xl bg-krem" />}
              </div>
            </div>
            <div className="yazdirma flex flex-wrap justify-end gap-1 border-t border-cizgi px-2 py-1">
              <button className="dugme px-0" disabled={i === 0} onClick={() => tasi(i, i - 1)} aria-label={`${i + 1}. tercihi yukarı taşı`}><ArrowUp size={20} /></button>
              <button className="dugme px-0" disabled={i === liste.length - 1} onClick={() => tasi(i, i + 1)} aria-label={`${i + 1}. tercihi aşağı taşı`}><ArrowDown size={20} /></button>
              <button className="secim my-auto disabled:opacity-50" aria-pressed={kiyas.includes(id)}
                disabled={!kiyas.includes(id) && kiyas.length >= KIYAS_SINIRI}
                onClick={() => kiyasDegistir(id)}><Columns3 size={18} aria-hidden />{kiyas.includes(id) ? "Kıyasta" : "Kıyasla"}</button>
              <button className="dugme px-0" onClick={() => listeDegistir(id)} aria-label={`${i + 1}. tercihi sil`}><Trash2 size={20} /></button>
            </div>
          </li>
        ))}
      </ol>

      {kiyas.length >= 2 && <p className="yazdirma mt-4"><Link className="dugme-sade" href="/karsilastir/"><Columns3 size={18} aria-hidden />{kiyas.length} okulu karşılaştır</Link></p>}
      <p className="mt-6 text-[15px] text-soluk">Bu bir taslaktır. MEB 2026 yerleştirme raporuna göre merkezî sınavla öğrenci alan okullar için en fazla 10 tercih yapılır ve önce yerel yerleştirme tercihi yapmak zorunludur. Resmî tercihini MEB&apos;in açtığı tercih ekranından yap; taban puanlar nakillerle değişebilir. Yüzdelikler puandan yaklaşık olarak hesaplanır.</p>
    </>
  );
}
