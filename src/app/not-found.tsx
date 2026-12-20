import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sayfa bulunamadı – ${SITE.name}`,
  description: "Aradığın sayfa taşınmış ya da hiç var olmamış olabilir. Ana sayfaya dön veya liseleri ara.",
  robots: { index: false },
};

export default function Bulunamadi() {
  return (
    <main className="metin">
      <h1>Aradığın sayfa bulunamadı</h1>
      <p>Bu adres taşınmış ya da hiç var olmamış olabilir. Merak etme, aşağıdan devam edebilirsin.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/" className="dugme-ana !no-underline !text-white">Ana sayfaya dön</Link>
        <Link href="/okullar/" className="dugme-sade !no-underline !text-murekkep">Liseleri ara</Link>
      </div>
    </main>
  );
}
