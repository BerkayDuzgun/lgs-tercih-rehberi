import type { Metadata } from "next";
import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { KayitliListe } from "./KayitliListe";

export const metadata: Metadata = {
  title: "Bağlantı yok – Lise Yolu",
  description: "İnternet bağlantısı yokken kayıtlı tercih listene buradan ulaşabilirsin.",
  robots: { index: false },
};

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Çevrimdışı" baslik="Bağlantı yok; kayıtlı tercih listen burada" />
      <div className="metin">
        <KayitliListe />
        <p>Lise arama, puan hesaplama ve karşılaştırma da bağlantı olmadan açılır. Taban puanlar en son çevrimiçi olduğun günkü hâliyle görünür.</p>
        <p className="flex flex-wrap gap-2">
          <Link prefetch={false} href="/" className="dugme-sade !no-underline">Lise ara</Link>
          <Link prefetch={false} href="/hesapla/" className="dugme-sade !no-underline">Puan hesapla</Link>
        </p>
      </div>
    </main>
  );
}
