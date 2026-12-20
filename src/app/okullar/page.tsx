import { OkulArama } from "@/components/OkulArama";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Lise ara: taban puan ve yüzdelik dilime göre okullar – LGS Lise Rehberi",
  "Sınavla öğrenci alan fen, sosyal bilimler, Anadolu, imam hatip ve mesleki liseleri il, ilçe, okul türü, yabancı dil ve hazırlık sınıfına göre süz; yüzdelik dilimine uygun aralığı gör.",
  "/okullar/",
);

export default function Sayfa() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 md:py-10">
      <p className="font-baslik font-semibold text-teal-koyu">Merkezî yerleştirme</p>
      <h1 className="mt-1 mb-2 text-3xl font-bold md:text-4xl">Lise ara</h1>
      <p className="mb-5 max-w-2xl text-soluk">Sınavla öğrenci alan liselerin e-Okul&apos;daki taban puanları ve güncel boş kontenjanları. Okula dokunarak ayrıntısını aç, beğendiklerini tercih taslağına ekle.</p>
      <OkulArama />
    </main>
  );
}
