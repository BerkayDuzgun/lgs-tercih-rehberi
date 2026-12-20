import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Çerez politikası – Lise Yolu",
  "Lise Yolu'nun kullandığı yerel depolama kayıtları, isteğe bağlı reklam çerezleri ve çerez tercihini nasıl değiştirebileceğin.",
  "/cerez-politikasi/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Yasal" baslik="Çerez politikası" />
      <div className="metin">
        <p>
          Çerezler ve benzeri teknolojiler, bir sitenin tarayıcında küçük bilgiler saklamasını sağlar. Bu sayfada Lise Yolu&apos;nun
          neleri, ne amaçla sakladığını anlatıyoruz. Metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) dikkate alınarak hazırlanmıştır.
        </p>

        <h2>Zorunlu kayıtlar</h2>
        <p>
          Sitenin çalışması için gereken bilgiler tarayıcının yerel depolama alanında (localStorage) “lgs:” önekiyle tutulur:
        </p>
        <ul>
          <li><strong>lgs:liste</strong>: tercih taslağına eklediğin okullar ve sıraları,</li>
          <li><strong>lgs:kiyas</strong>: karşılaştırmak için seçtiğin okullar,</li>
          <li><strong>lgs:puan</strong>, <strong>lgs:yuzdelik</strong>, <strong>lgs:il</strong>: girdiğin puan, yüzdelik dilim ve seçtiğin il,</li>
          <li><strong>lgs:cerez</strong>: çerez bildirimindeki tercihin.</li>
        </ul>
        <p>
          Bu kayıtlar yalnızca senin cihazında kalır, sunucuya gönderilmez ve seni tanımak için kullanılmaz. Silindiklerinde listen ve
          ayarların sıfırlanır.
        </p>

        <h2>İsteğe bağlı reklam çerezleri</h2>
        <p>
          Site sahibi reklam hizmetini etkinleştirdiyse sayfalarda Google AdSense reklamları görünebilir. Google ve iş ortakları,
          reklamları göstermek ve ölçmek için çerez kullanabilir. Bu çerezleri Google yerleştirir; içerikleri ve saklama süreleri
          Google&apos;ın politikalarına tabidir.
        </p>
        <p>
          İlk ziyaretinde çıkan bildirimde iki seçeneğin var:
        </p>
        <ul>
          <li><strong>Kabul et</strong>: zorunlu kayıtlara ek olarak reklam çerezlerine de izin verirsin.</li>
          <li><strong>Yalnızca gerekli</strong>: site yalnızca yukarıdaki zorunlu kayıtları kullanır, reklam çerezlerine onay vermemiş olursun.</li>
        </ul>

        <h2>Tercihini nasıl değiştirirsin?</h2>
        <p>
          Tarayıcının ayarlarından bu sitenin verilerini sildiğinde çerez bildirimi yeniden çıkar ve seçimini baştan yapabilirsin.
          Tarayıcın üçüncü taraf çerezlerini tamamen engellemene de izin verir. Google&apos;ın kişiselleştirilmiş reklam ayarlarını{" "}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Reklam Ayarları</a> sayfasından yönetebilirsin.
        </p>
        <p>
          Kişisel verilerle ilgili ayrıntılar için <Link href="/gizlilik-politikasi/">gizlilik politikasına</Link> bakabilirsin.
        </p>
      </div>
    </main>
  );
}
