import { TercihListesi } from "@/components/TercihListesi";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "LGS tercih listesi taslağı (10 okul) – Lise Yolu",
  "Yüzdelik dilimine göre 10 okulluk tercih taslağını sırala, İddialı / Hedef / Güçlü ihtimal dengesini gör; listeni yazdır, PDF yap veya WhatsApp ile paylaş.",
  "/tercihlerim/",
);

export default function Sayfa() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-6 md:py-10">
      <header className="yazdirma">
        <p className="etiket">Tercih taslağı · en fazla 10 okul</p>
        <h1 className="mt-1 text-2xl font-bold md:text-3xl">Tercihlerim</h1>
      </header>
      <TercihListesi />
    </main>
  );
}
