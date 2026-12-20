import { TercihListesi } from "@/components/TercihListesi";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "LGS tercih listesi taslağı (10 okul) – LGS Lise Rehberi",
  "Merkezî sınavla öğrenci alan okullardan seçtiğin 10 okulu sırala, okul türü çeşitliliğini denetle; listeni yazdır, PDF yap veya WhatsApp ile paylaş.",
  "/tercihlerim/",
);

export default function Sayfa() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-6 md:py-10">
      <p className="font-baslik font-semibold text-teal-koyu">Tercih taslağı</p>
      <h1 className="mt-1 mb-3 text-3xl font-bold md:text-4xl">Tercihlerim</h1>
      <TercihListesi />
    </main>
  );
}
