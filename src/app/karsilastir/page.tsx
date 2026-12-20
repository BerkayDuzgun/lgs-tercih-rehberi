import { Karsilastirma } from "@/components/Karsilastirma";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Liseleri karşılaştır – Lise Yolu",
  "En fazla 3 liseyi yan yana gör: okul türü, taban puan, yaklaşık dilim, yön, güncel boş kontenjan, hazırlık sınıfı ve yabancı dil.",
  "/karsilastir/",
);

export default function Sayfa() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <p className="etiket">Yan yana · en fazla 3 okul</p>
      <h1 className="mt-1 mb-4 text-2xl font-bold md:text-3xl">Liseleri karşılaştır</h1>
      <Karsilastirma />
    </main>
  );
}
