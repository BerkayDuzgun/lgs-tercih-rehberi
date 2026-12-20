import { Karsilastirma } from "@/components/Karsilastirma";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Liseleri karşılaştır – LGS Lise Rehberi",
  "En fazla 3 liseyi yan yana gör: okul türü, taban puan, yaklaşık yüzdelik, güncel boş kontenjan, hazırlık sınıfı ve yabancı dil.",
  "/karsilastir/",
);

export default function Sayfa() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <p className="font-baslik font-semibold text-teal-koyu">Yan yana</p>
      <h1 className="mt-1 mb-3 text-3xl font-bold md:text-4xl">Liseleri karşılaştır</h1>
      <Karsilastirma />
    </main>
  );
}
