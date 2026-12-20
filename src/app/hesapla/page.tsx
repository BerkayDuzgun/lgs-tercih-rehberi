import { SayfaBandi } from "@/components/Kabuk";
import { HesapPaneli } from "@/components/HesapPaneli";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "LGS puan hesaplama: netten puan ve yüzdelik dilim – Lise Yolu",
  "Doğru ve yanlışlarından yaklaşık LGS puanını ve yüzdelik dilimini hesapla, hedef okul için kaç net gerektiğini gör, denemelerini kaydet.",
  "/hesapla/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Yaklaşık hesap · MEB 2026 verisi" baslik="LGS puan hesaplama" genislik="max-w-5xl" />
      <HesapPaneli />
    </main>
  );
}
