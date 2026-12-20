import type { Metadata } from "next";
import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sayfa bulunamadı – ${SITE.name}`,
  description: "Aradığın sayfa taşınmış ya da hiç var olmamış olabilir. Lise aramaya dönebilirsin.",
  robots: { index: false },
};

export default function Bulunamadi() {
  return (
    <main>
      <SayfaBandi etiket="404" baslik="Bu sayfa yok" />
      <div className="metin">
        <p>Adres taşınmış ya da yanlış yazılmış olabilir. Lise aramaya buradan dönebilirsin.</p>
        <p className="mt-6">
          <Link href="/" className="dugme-ana !text-white !no-underline">Lise aramaya dön</Link>
        </p>
      </div>
    </main>
  );
}
