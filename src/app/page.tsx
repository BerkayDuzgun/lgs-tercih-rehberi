import { OkulArama } from "@/components/OkulArama";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "LGS lise tercihi: yüzdelik dilimine göre okullar – Lise Yolu",
  "Yüzdelik dilimini gir; sınavla öğrenci alan liseleri il, ilçe, okul türü, yabancı dil ve hazırlık sınıfına göre süz, İddialı / Hedef / Güçlü ihtimal diye ayrılmış hâlde gör.",
  "/",
);

export default function Sayfa() {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-5 pb-10 md:pt-8">
      <h1 className="mb-2 text-2xl font-bold md:text-3xl">Yüzdelik dilimine göre liseler</h1>
      <OkulArama />
    </main>
  );
}
