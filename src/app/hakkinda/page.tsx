import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { SayfaBandi } from "@/components/Kabuk";
import { pageMeta } from "@/lib/site";
import { tarihYaz } from "@/lib/bicim";
import { TAKVIM } from "@/lib/takvim";
import { VERI } from "@/lib/yerVerisi";
import { EGRI_YILI, KAYNAK_YILI } from "@/lib/yil";

export const metadata = pageMeta(
  "Hakkında – Lise Yolu",
  "Lise Yolu'nun amacı, sunduğu araçlar, kullandığı resmî veri kaynakları ve verinin sınırları.",
  "/hakkinda/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Lise Yolu" baslik="Hakkında" />
      <div className="metin">
        <p>
          Lise Yolu, lise tercihine hazırlanan 8. sınıf öğrencileri ve aileleri için hazırlanmış ücretsiz bir yardımcıdır.
          Amacımız, dağınık duran bilgileri tek yerde toplamak ve tercih listeni sakin kafayla, verilere bakarak hazırlamana yardım etmek.
        </p>
        <p>
          Bu site bağımsız bir rehberdir. MEB ile resmî bir bağı yoktur. Kesin ve bağlayıcı bilgi her zaman e-Okul&apos;da ve MEB duyurularındadır.
          Tercihini kaydetmeden önce oradan mutlaka kontrol et.
        </p>

        <h2>Neler yapabilirsin?</h2>
        <ul>
          <li><Link href="/hesapla/">Puan ve yüzdelik hesaplayıcı</Link>: Doğru ve yanlış sayılarından yaklaşık LGS puanını ve yüzdelik dilimini gör.</li>
          <li><Link href="/">Lise arama</Link>: Sınavla öğrenci alan liseleri ara, taban puanlarına ve güncel boş kontenjanlarına bak.</li>
          <li><Link href="/tercihlerim/">Tercih taslağı</Link>: Merkezî yerleştirme için en fazla 10 okulluk listeni oluştur ve sırala.</li>
          <li><Link href="/karsilastir/">Karşılaştırma</Link>: Aklındaki okulları yan yana koyup farklarını gör.</li>
          <li><Link href="/rehber/">Rehber</Link>: Tercih, puan hesabı, nakil, sınav günü ve itiraz kuralları; her bölüm kaynağıyla ve sayfa numarasıyla.</li>
        </ul>
        <p>
          Listen ve ayarların yalnızca kendi tarayıcında saklanır, bize gönderilmez. Ayrıntılar için <Link href="/gizlilik-politikasi/">gizlilik politikasına</Link> bakabilirsin.
        </p>

        <h2>Veriler nereden geliyor?</h2>
        <ul>
          <li>Okul, program, taban puan ve boş kontenjan bilgileri MEB e-Okul&apos;daki herkese açık “Ortaöğretim Kurumları Taban Puan Bilgileri” sayfasından okunur.</li>
          <li>Yüzdelik dilim eğrisi Altınordu İlçe MEM LGS Planlama Defteri ile MEB {EGRI_YILI} Merkezî Sınav Raporu&apos;na dayanır.</li>
          <li>Puan hesabı için MEB {KAYNAK_YILI} Merkezî Sınav Raporu&apos;ndaki soru güçlüğü ve güvenirlik değerleri kullanılır.</li>
          <li>Tercih sayısı kuralları MEB&apos;in {KAYNAK_YILI} İlk Yerleştirme Sonuç Raporu&apos;ndan, tercih ve nakil tarihleri {KAYNAK_YILI} başvuru kılavuzundan alınmıştır.</li>
          <li>{TAKVIM.yil} merkezî sınav tarihi MEB ÖDSGM&apos;nin {TAKVIM.yil} Yılı Sınav Uygulama Takvimi&apos;nden alınmıştır (<Link href="/takvim/">takvim sayfası</Link>).</li>
        </ul>
        <p data-testid="guncelleme">
          Okul verisi e-Okul&apos;dan yeniden okunarak güncellenir; düzenli bir takvim sözü vermiyoruz. Son okuma: <strong>{tarihYaz(VERI.okundu)}</strong>.
          Bu tarih arama sayfasının başında ve her okul sayfasında da yazar. Belgelerdeki kurallar yeni yılın kılavuzu yayımlandığında gözden geçirilir.
        </p>

        <AdSlot yer="icerik" />

        <h2>Bilmen gereken sınırlar</h2>
        <ul>
          <li>Sitede gördüğün boş kontenjan, e-Okul&apos;daki güncel boş yer sayısıdır. Okulun toplam kontenjanı değildir.</li>
          <li>Taban puan, nakillerle güncellenen emsal puandır. Çizgi (—) görüyorsan o programda puan oluşmamıştır.</li>
          <li>Yüzdelik dilim ve hesaplayıcının verdiği puan yaklaşıktır. MEB standart sapmaları yayımlamadığı için kesin değer hesaplanamaz.</li>
          <li>Pansiyon ve toplam kontenjan bilgisi bu kaynakta yok. Bu yüzden sitede gösterilmez.</li>
          <li>Veri, okunduğu günün durumunu yansıtır. Okuma sürerken bazı iller veya okullar listede eksik olabilir.</li>
        </ul>
        <p>
          Bir hata fark edersen <Link href="/iletisim/">iletişim sayfasından</Link> bize yazabilirsin. Bildirilen hatayı resmî kaynakla (e-Okul ya da
          ilgili MEB belgesi) karşılaştırırız; kaynakla uyuşmayan bilgiyi düzeltir, kaynakta olmayan bilgiyi ise tahminle doldurmayız. Merak ettiklerin için <Link href="/sss/">sık sorulan sorulara</Link> da göz at.
        </p>
      </div>
    </main>
  );
}
