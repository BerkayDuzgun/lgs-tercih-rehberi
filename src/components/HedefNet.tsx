"use client";
import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { puanYaz, yuzdeYaz } from "@/lib/bicim";
import { DERSLER, hedefeKacNet, netler, type Cevaplar, type Muaf, type Secenek } from "@/lib/hesap";
import type { Program } from "@/lib/okul";
import { okulDilimi } from "@/lib/yon";
import { TurNoktasi } from "./OkulKarti";
import { okulAlt, yer } from "./okulYardim";

/** Şapka, Türkçe harf ve büyük/küçük farkını yok sayan arama anahtarı */
const aramaAnahtari = (s: string) =>
  s.toLocaleLowerCase("tr").normalize("NFD").replace(/\p{M}/gu, "").replace(/ı/g, "i").replace(/\s+/g, " ").trim();

/** "Matematik +7 net · Fen +7 net" */
/** 6 · 6,67 (kesirli artış yalnızca dersin bütün kalan payı alındığında çıkar) */
export const netYaz = (v: number) => v.toLocaleString("tr-TR", { maximumFractionDigits: 2 });
export const artisYaz = (s: Secenek) =>
  DERSLER.filter((d) => (s.artis[d.id] ?? 0) > 0).map((d) => `${d.kisa} +${netYaz(s.artis[d.id]!)} net`).join(" · ");

const ONERI = 8;

/** "Hedef okula kaç net?": hedef okul seçimi ve hedefeKacNet seçenekleri */
export function HedefNet({ c, muaf, hedef, setHedef, programlar, harita, hata, yeniden }: {
  c: Cevaplar; muaf: Muaf; hedef: string | null; setHedef: (id: string | null) => void;
  programlar: Program[] | null; harita: Map<string, Program> | null; hata: boolean; yeniden: () => void;
}) {
  const [q, setQ] = useState("");
  const anahtarlar = useMemo(() => programlar?.map((p) => [p, aramaAnahtari(`${p.ad} ${p.ilce} ${p.il}`)] as const) ?? [], [programlar]);
  const terimler = aramaAnahtari(q).split(" ").filter(Boolean);
  const oneriler = useMemo(() => {
    if (aramaAnahtari(q).length < 2) return [];
    const t = aramaAnahtari(q).split(" ").filter(Boolean);
    return anahtarlar.filter(([, a]) => t.every((x) => a.includes(x))).map(([p]) => p)
      .sort((a, b) => (b.taban ?? -1) - (a.taban ?? -1)).slice(0, ONERI);
  }, [anahtarlar, q]);
  const p = hedef && harita ? harita.get(hedef) ?? null : null;

  return (
    <section aria-labelledby="hedef-baslik" className="kutu" data-testid="hedef-net">
      <h2 id="hedef-baslik" className="text-xl font-semibold">Hedef okula kaç net?</h2>
      <p className="mt-1 text-[15px] text-soluk">Bir okul seç; tabanına ulaşmak için netlerine kaç net eklemen gerektiğini birkaç yoldan gösterelim.</p>

      {!hedef && (
        <div className="yazdirma mt-4">
          <label className="block text-[15px] font-medium">Okul ara
            <input type="search" enterKeyHint="search" className="giris mt-1" data-testid="hedef-ara" placeholder="Okul adı, ilçe veya il" autoComplete="off"
              value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          {/* Yükleniyor satırının yeri veri gelince de korunur: alttaki bölümler kaymaz */}
          <div className="min-h-8">
          {hata ? (
            <p className="mt-2 text-[15px]">Okul verisi yüklenemedi. <button type="button" className="dugme px-2 text-cam underline underline-offset-4" onClick={yeniden}>Tekrar dene</button></p>
          ) : !programlar ? (
            <p className="js-gerek mt-2 text-[15px] text-soluk">Okul verisi yükleniyor…</p>
          ) : terimler.length > 0 && aramaAnahtari(q).length >= 2 && oneriler.length === 0 ? (
            <p className="mt-2 text-[15px]" aria-live="polite">Bu aramayla eşleşen okul yok.</p>
          ) : oneriler.length > 0 && (
            <ul className="mt-2 divide-y divide-cizgi border-y border-cizgi" aria-label="Okul önerileri" data-testid="hedef-oneriler">
              {oneriler.map((o) => (
                <li key={o.id}>
                  <button type="button" className="flex min-h-11 w-full items-center gap-3 px-1 py-2 text-left hover:bg-cam-acik/50"
                    onClick={() => { setHedef(o.id); setQ(""); }}>
                    <TurNoktasi tur={o.tur} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium break-words">{o.ad}</span>
                      <span className="block text-sm text-soluk">{yer(o)} · {okulAlt(o)}</span>
                    </span>
                    <span className="sayi text-[15px]">{puanYaz(o.taban)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          </div>
        </div>
      )}

      {hedef && !programlar && !hata && <p className="js-gerek mt-4 text-[15px] text-soluk">Okul verisi yükleniyor…</p>}
      {hedef && hata && <p className="mt-4 text-[15px]">Okul verisi yüklenemedi. <button type="button" className="dugme px-2 text-cam underline underline-offset-4" onClick={yeniden}>Tekrar dene</button></p>}
      {hedef && programlar && !p && (
        <div className="mt-4">
          <p className="text-[15px]">Bu bağlantıdaki hedef okul güncel veride bulunamadı.</p>
          <button type="button" className="dugme-sade yazdirma mt-2" onClick={() => setHedef(null)}>Başka okul seç</button>
        </div>
      )}
      {p && <HedefSonuc p={p} c={c} muaf={muaf} temizle={() => setHedef(null)} />}
    </section>
  );
}

function HedefSonuc({ p, c, muaf, temizle }: { p: Program; c: Cevaplar; muaf: Muaf; temizle: () => void }) {
  const s = p.taban == null ? null : hedefeKacNet(netler(c), p.taban, muaf);
  const od = okulDilimi(p);
  return (
    <div className="mt-4" data-testid="hedef-sonuc">
      <div className="flex flex-wrap items-start justify-between gap-3 border-l-4 border-l-cam pl-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-semibold break-words"><TurNoktasi tur={p.tur} />{p.ad}</p>
          <p className="text-sm text-soluk">{yer(p)} · {okulAlt(p)}</p>
        </div>
        <button type="button" className="dugme-sade yazdirma px-3 text-[15px]" data-testid="hedef-temizle" onClick={temizle}>
          <X size={17} aria-hidden />Hedefi kaldır
        </button>
      </div>

      {p.taban == null || !s ? (
        <p className="mt-3 text-[15px]">Bu programın tabanı oluşmamış; hedef hesaplanamaz.</p>
      ) : (
        <>
          <p className="mt-3 text-[15px]">
            Gerekli puan <span className="sayi font-semibold" data-testid="hedef-taban" data-deger={p.taban}>≈ {puanYaz(p.taban)}</span> (okulun e-Okul&apos;daki güncel tabanı) · <span className="sayi">≈ {yuzdeYaz(od)}</span>
          </p>
          <div aria-live="polite" className="mt-3" data-testid="hedef-durum" data-durum={s.durum}>
            {s.durum === "zaten" && <p className="text-[15px] font-medium">Şu anki netlerin bu tabanı geçiyor (≈ <span className="sayi">{puanYaz(s.puan)}</span> puan).</p>}
            {s.durum === "ulasilamaz" && (
              <p className="text-[15px]">Bu taban, bütün soruları doğru yapsan bile bu hesapla ulaşılabilecek en yüksek puanın (≈ <span className="sayi">{puanYaz(s.enCok)}</span>) üstünde kalıyor. Tabanlar nakillerle değiştiği ve hesap yaklaşık olduğu için okulun güncel durumunu ayrıca kontrol et.</p>
            )}
            {s.durum === "secenek" && (
              <>
                <p className="text-[15px]">Şu anki netlerinle ≈ <span className="sayi">{puanYaz(s.puan)}</span> puan. {s.secenekler.length ? "Tabana ulaşmanın birkaç yolu:" : "Tam net adımlarıyla bu tabana ulaşan bir seçenek bulunamadı."}</p>
                {s.secenekler.length > 0 && <ul className="mt-2 grid gap-2 sm:grid-cols-2" data-testid="hedef-secenekler">
                  {s.secenekler.map((o) => (
                    <li key={o.ad} className="rounded-md border border-cizgi bg-krem p-3">
                      <h3 className="font-semibold">{o.ad}</h3>
                      <p className="mt-1 text-[15px]">{artisYaz(o)}</p>
                      <p className="mt-1 text-sm text-soluk">Toplam <span className="sayi text-murekkep">+{netYaz(o.toplam)} net</span> · sonuç <span className="sayi text-murekkep">≈ {puanYaz(o.puan)}</span> puan</p>
                    </li>
                  ))}
                </ul>}
                <p className="mt-3 text-sm text-soluk">+1 net = boş bir soruyu doğruya çevirmek; bir yanlışı doğruya çevirmek +1⅓ net eder.</p>
              </>
            )}
          </div>
        </>
      )}
      <p className="mt-2 text-sm text-soluk">Taban, e-Okul&apos;daki emsal puandır ve nakillerle değişir; hesap yaklaşıktır.</p>
    </div>
  );
}
