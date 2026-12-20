import { Columns3, ListOrdered, Search } from "lucide-react";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Hesaplayici } from "@/components/Hesaplayici";
import { HizliAra } from "@/components/OkulArama";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "LGS puan ve yüzdelik hesaplama, lise arama – LGS Lise Rehberi",
  "Doğru ve yanlışlarını gir, yaklaşık LGS puanını ve yüzdelik dilimini gör; sonra dilimine uygun liseleri bul, 10 okulluk tercih taslağını hazırla.",
  "/",
);

const ADIMLAR = [
  { ikon: Search, baslik: "Liseleri incele", metin: "Taban puan, yaklaşık yüzdelik ve güncel boş kontenjanı il ve ilçeye göre gör.", href: "/okullar/" },
  { ikon: Columns3, baslik: "Yan yana koy", metin: "Kararsız kaldığın 2-3 okulu tek ekranda karşılaştır.", href: "/karsilastir/" },
  { ikon: ListOrdered, baslik: "Taslağını hazırla", metin: "En fazla 10 okulu istek sırana diz; yazdır ya da WhatsApp'tan paylaş.", href: "/tercihlerim/" },
];

export default function Sayfa() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6 md:py-12">
      <p className="font-baslik font-semibold text-teal-koyu">LGS Lise Rehberi</p>
      <h1 className="mt-1 mb-6 text-3xl font-bold md:text-5xl">Puanın ve yüzdelik dilimin yaklaşık kaç?</h1>
      <Hesaplayici />

      <section aria-labelledby="lise-ara" className="mt-8 rounded-2xl bg-white p-5 shadow-sm md:p-6">
        <h2 id="lise-ara" className="text-2xl font-semibold">Lise ara</h2>
        <p className="mt-1 mb-4 text-soluk">İlini seç; yüzdelik dilimini girdiysen sana uygun aralığı da gösteririz.</p>
        <HizliAra />
      </section>

      <section className="mt-8 rounded-2xl bg-gunes-acik p-5">
        <h2 className="text-xl font-semibold">Neden puan yerine yüzdelik dilime bakmalısınız?</h2>
        <p className="mt-2">Sınavın zorluğu her yıl değiştiği için aynı puan farklı yıllarda farklı başarıyı gösterebilir. Yüzdelik dilim ise öğrencinin o yıl sınava girenler arasındaki yerini gösterir ve okulları yıllar arasında karşılaştırmayı kolaylaştırır.</p>
      </section>

      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {ADIMLAR.map(({ ikon: Ikon, baslik, metin, href }) => (
          <li key={href}>
            <Link href={href} className="flex h-full min-h-11 gap-3 rounded-2xl bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
              <Ikon aria-hidden className="mt-1 shrink-0 text-teal-koyu" size={22} />
              <span><b className="block font-baslik text-lg">{baslik}</b><span className="text-[15px] text-soluk">{metin}</span></span>
            </Link>
          </li>
        ))}
      </ul>
      <AdSlot className="mt-8" />

      <section className="mt-8 text-base text-soluk">
        <h2 className="text-lg font-semibold text-murekkep">Nasıl hesaplıyoruz?</h2>
        <p className="mt-2">Üç yanlış bir doğruyu götürür. Türkçe, matematik ve fen 4; diğer dersler 1 katsayıyla hesaba katılır. MEB derslerin standart sapmalarını yayımlamadığı için bunları 2026 sınav raporundaki güçlük ve güvenirlik değerlerinden tahmin ediyoruz. Yüzdelik, Altınordu İlçe Millî Eğitim Müdürlüğünün yayımladığı 2026 puan ve yüzdelik değerlerinin arasından hesaplanır.</p>
        <p className="mt-2">Sonuç resmî değildir. Kesin puan ve yüzdelik yalnızca MEB sınav sonuç belgesinde yer alır. Bu site MEB ile bağlantılı değildir.</p>
      </section>
    </main>
  );
}
