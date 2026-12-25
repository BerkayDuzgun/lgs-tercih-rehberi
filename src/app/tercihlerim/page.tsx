import { SayfaBandi } from "@/components/Kabuk";
import { JsGerekli } from "@/components/JsGerekli";
import { BantDilimi, TercihListesi } from "@/components/TercihListesi";
import { YerlesimGercekleriKayitli } from "@/components/YerlesimGercekleri";
import { pageMeta } from "@/lib/site";
import { VERI_ETIKETI } from "@/lib/yerVerisi";

export const metadata = pageMeta(
  "LGS tercih listesi taslağı (10 okul) – Lise Yolu",
  "10 okulluk LGS tercih taslağını hazırla ve sırala, Çok zor / İddialı / Hedef / Güçlü ihtimal dengesini gör; listeni yazdır veya WhatsApp ile paylaş.",
  "/tercihlerim/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket={`Tercih taslağı · ${VERI_ETIKETI}`} baslik="Tercihlerim" genislik="max-w-3xl" yazdirmadaGizle>
        <BantDilimi />
      </SayfaBandi>
      <div className="mx-auto max-w-3xl px-4 pt-5 pb-6 md:pt-6 md:pb-10">
        <JsGerekli arac="Tercih taslağı" />
        <TercihListesi />
        <div className="yazdirma mt-8"><YerlesimGercekleriKayitli /></div>
      </div>
    </main>
  );
}
