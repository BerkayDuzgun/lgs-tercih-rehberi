import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { Ld, kirinti } from "@/components/Ld";
import { REHBER, rehberYolu } from "@/lib/rehber";
import { pageMeta } from "@/lib/site";
import { gunYaz, SINAV, TAKVIM } from "@/lib/takvim";
import { KAYNAK_YILI } from "@/lib/yil";
import { SayfaYolu } from "@/components/YerSayfasi";

export const metadata = pageMeta(
  "LGS tercih rehberi: puan, yüzdelik, nakil – Lise Yolu",
  `LGS tercihi nasıl yapılır, puan nasıl hesaplanır, yüzdelik dilim nedir, nakil, emsal puan ve pansiyonlu okul: MEB'in ${KAYNAK_YILI} belgelerine dayanan rehber.`,
  "/rehber/",
);

const YOL: [string, string][] = [["Lise ara", "/"], ["Rehber", "/rehber/"]];

export default function Sayfa() {
  return (
    <main>
      <Ld veri={kirinti(YOL)} />
      <SayfaBandi etiket="Rehber · resmî belgelere göre" baslik="LGS tercih rehberi" />
      <div className="mx-auto max-w-2xl px-4 pt-4 pb-10">
        <SayfaYolu yol={YOL} />
        <p className="mt-3">Tercih döneminde en çok sorulan konular, MEB&apos;in {KAYNAK_YILI} kılavuzu ve raporları ile il ve ilçe millî eğitim müdürlüklerinin rehberlerine dayanarak. Her bölümün altında kaynağı yazar.</p>
        <ul className="mt-6 space-y-3">
          <li>
            <Link prefetch={false} href="/takvim/" className="block rounded-2xl border border-cizgi bg-yuzey p-4 shadow-sm hover:border-cam">
              <span className="block text-lg font-semibold text-cam">{TAKVIM.yil} LGS takvimi</span>
              <span className="mt-1 block text-[15px] text-soluk">Merkezî sınav {gunYaz(SINAV.tarih!)}. MEB&apos;in resmî takviminden; diğer tarihler açıklanınca eklenir.</span>
            </Link>
          </li>
          {REHBER.map((s) => (
            <li key={s.slug}>
              <Link prefetch={false} href={rehberYolu(s)} className="block rounded-2xl border border-cizgi bg-yuzey p-4 shadow-sm hover:border-cam">
                <span className="block text-lg font-semibold text-cam">{s.baslik}</span>
                <span className="mt-1 block text-[15px] text-soluk">{s.ozet}</span>
              </Link>
            </li>
          ))}
          <li>
            <Link prefetch={false} href="/sss/" className="block rounded-2xl border border-cizgi bg-yuzey p-4 shadow-sm hover:border-cam">
              <span className="block text-lg font-semibold text-cam">Sık sorulan sorular</span>
              <span className="mt-1 block text-[15px] text-soluk">Kısa yanıtlar: kaç tercih, eşit puan, boş kontenjan, uygulama olarak ekleme.</span>
            </Link>
          </li>
        </ul>
      </div>
    </main>
  );
}
