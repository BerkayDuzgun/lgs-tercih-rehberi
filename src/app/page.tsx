import { OkulArama } from "@/components/OkulArama";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "LGS lise tercihi: yüzdelik dilimine göre okullar – Lise Yolu",
  "Yüzdelik dilimini gir; sınavla öğrenci alan liseleri il, ilçe, okul türü, yabancı dil ve hazırlık sınıfına göre süz, İddialı / Hedef / Güçlü ihtimal diye ayrılmış hâlde gör.",
  "/",
);

/** Araç, marka bandının hemen altında tam genişlikte başlar; h1 araç panelindedir */
export default function Sayfa() {
  return (
    <main>
      <OkulArama />
    </main>
  );
}
