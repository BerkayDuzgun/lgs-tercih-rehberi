import { Karsilastirma } from "@/components/Karsilastirma";
import { JsGerekli } from "@/components/JsGerekli";
import { SayfaBandi } from "@/components/Kabuk";
import { pageMeta } from "@/lib/site";
import { VERI, VERI_ETIKETI } from "@/lib/yerVerisi";

export const metadata = pageMeta(
  "Liseleri karşılaştır – Lise Yolu",
  "En fazla 3 liseyi yan yana gör: okul türü, taban puan, yaklaşık dilim, yön, güncel boş kontenjan, hazırlık sınıfı ve yabancı dil.",
  "/karsilastir/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket={`Yan yana · ${VERI_ETIKETI}`} baslik="Liseleri karşılaştır" genislik="max-w-5xl" yazdirmadaGizle />
      <div className="mx-auto max-w-5xl px-4 pt-2 pb-6 md:pt-4 md:pb-10">
        <JsGerekli arac="Karşılaştırma aracı" />
        <Karsilastirma kaynak={VERI.kaynak} okundu={VERI.okundu} />
      </div>
    </main>
  );
}
