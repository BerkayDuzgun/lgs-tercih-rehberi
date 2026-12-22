import type { Metadata } from "next";
import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { BulunamadiOneri } from "@/components/BulunamadiOneri";
import { SITE } from "@/lib/site";
import { ILLER } from "@/lib/yerVerisi";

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
        <p>Adres taşınmış ya da yanlış yazılmış olabilir. Aradığın okulu ya da ilçeyi buradan bulabilirsin.</p>
        <BulunamadiOneri iller={ILLER.map((x): [string, string] => [x.slug, x.ad])} />
        <p className="mt-6">
          Ya da <Link prefetch={false} href="/il/">illere göre taban puanlarına</Link>, <Link prefetch={false} href="/rehber/">LGS rehberine</Link> bak
          veya <Link href="/">lise aramaya dön</Link>.
        </p>
      </div>
    </main>
  );
}
