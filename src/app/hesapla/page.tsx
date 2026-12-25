import Link from "next/link";
import { JsGerekli } from "@/components/JsGerekli";
import { SayfaBandi } from "@/components/Kabuk";
import { HesapPaneli } from "@/components/HesapPaneli";
import { pageMeta } from "@/lib/site";
import { KAYNAK_YILI } from "@/lib/yil";

export const metadata = pageMeta(
  "LGS puan hesaplama: netten puan ve yüzdelik – Lise Yolu",
  "Doğru ve yanlışlarından yaklaşık LGS puanını ve yüzdelik dilimini hesapla, hedef okul için kaç net gerektiğini gör, denemelerini kaydet.",
  "/hesapla/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket={`Yaklaşık hesap · MEB ${KAYNAK_YILI} verisi`} baslik="LGS puan hesaplama" genislik="max-w-5xl" />
      <div className="mx-auto max-w-5xl px-4"><JsGerekli arac="Puan hesaplama aracı" /></div>
      <HesapPaneli />
      <p className="yazdirma mx-auto max-w-5xl px-4 pb-8 text-[15px]">
        Puan adım adım nasıl bulunur? <Link prefetch={false} href="/rehber/lgs-puani-nasil-hesaplanir/" className="inline-flex min-h-11 items-center text-cam underline underline-offset-4">LGS puanı nasıl hesaplanır</Link>
      </p>
    </main>
  );
}
