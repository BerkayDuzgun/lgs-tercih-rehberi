"use client";
import { useEffect, useState } from "react";
import { sayiYaz } from "@/lib/bicim";
import { bugunTR, gunYaz, siradaki, TAKVIM, type Siradaki } from "@/lib/takvim";

/**
 * "Sıradaki adım" kartı: bugünün tarihi istemcide hesaplanır (statik HTML derleme günüyle bayatlamasın diye).
 * Sunucu çıktısında kart sınav gününü gösterir, kalan gün satırı boş durur; yükseklik sabit (CLS yok).
 */
export function SiradakiAdim() {
  const [s, setS] = useState<Siradaki | null | undefined>(undefined);
  useEffect(() => setS(siradaki(TAKVIM.adimlar, bugunTR())), []);

  const adim = s && s.durum !== "gecti" ? s.adim : null;
  const ilk = TAKVIM.adimlar.find((a) => a.tarih);
  return (
    <section aria-labelledby="siradaki-baslik" data-testid="siradaki" data-durum={s?.durum ?? "bekliyor"}
      className="mt-5 min-h-[8.5rem] rounded-2xl border border-cizgi border-l-4 border-l-cam bg-yuzey p-4 shadow-sm">
      <h2 id="siradaki-baslik" className="font-mono text-xs font-medium tracking-wider text-soluk uppercase">Sıradaki adım</h2>
      {s?.durum === "gecti" ? (
        <>
          <p className="mt-1.5 text-xl font-semibold">{s.son.ad} yapıldı ({gunYaz(s.son.tarih!)})</p>
          <p className="mt-1 text-[15px] text-soluk">Sonraki adımların tarihleri bu sayfada henüz yok. MEB&apos;in {TAKVIM.yil} kılavuzunu ve duyurularını takip et.</p>
        </>
      ) : (adim ?? ilk) ? (
        <>
          <p className="mt-1.5 text-xl font-semibold">{(adim ?? ilk)!.ad}: {gunYaz((adim ?? ilk)!.tarih!)}</p>
          <p className="mt-1 min-h-6 text-[15px] text-cam" aria-live="polite">
            {s?.durum === "bugun" && "Bugün. Başarılar!"}
            {s?.durum === "yaklasan" && <><b className="sayi font-semibold">{sayiYaz(s.kalan)}</b> gün kaldı</>}
          </p>
        </>
      ) : (
        <p className="mt-1.5 text-xl font-semibold">MEB {TAKVIM.yil} tarihlerini henüz açıklamadı</p>
      )}
    </section>
  );
}
