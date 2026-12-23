import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { pageMeta } from "@/lib/site";
import { KAYNAK_YILI } from "@/lib/yil";

export const metadata = pageMeta(
  "Kullanım koşulları – Lise Yolu",
  "Lise Yolu'nu kullanırken geçerli koşullar: bilgilerin niteliği, sorumluluk sınırı ve resmî kaynakların önceliği.",
  "/kullanim-kosullari/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Yasal" baslik="Kullanım koşulları" />
      <div className="metin">
        <p>
          Lise Yolu&apos;nu kullanarak aşağıdaki koşulları kabul etmiş sayılırsın. Metni kısa ve anlaşılır tutmaya çalıştık.
        </p>

        <h2>Sitenin niteliği</h2>
        <p>
          Bu site, lise tercihine hazırlanan öğrencilere ve ailelerine yardımcı olmak için hazırlanmış bağımsız bir rehberdir.
          Millî Eğitim Bakanlığı (MEB) ya da başka bir kamu kurumuyla resmî bir bağı yoktur ve onlar adına konuşmaz.
          Tercih ve kayıt işlemleri yalnızca MEB&apos;in resmî sistemleri üzerinden yapılır.
        </p>

        <h2>Bilgilerin doğruluğu</h2>
        <ul>
          <li>Okul verileri MEB e-Okul&apos;daki herkese açık taban puan sayfasından, okunduğu tarihteki hâliyle alınır. Sonradan değişmiş olabilir.</li>
          <li>Puan hesaplayıcının sonucu ve yüzdelik dilimler yaklaşıktır; resmî sonucun yerine geçmez.</li>
          <li>Sitedeki boş kontenjan, e-Okul&apos;daki güncel boş yer sayısıdır; toplam kontenjan değildir.</li>
          <li>Tercih kuralları ve tarihler MEB&apos;in {KAYNAK_YILI} belgelerine göre yazılmıştır. Her yıl yeni kılavuz yayımlanır; o yılın kılavuzu esas alınmalıdır.</li>
        </ul>
        <p>
          Tercih listeni kesinleştirmeden önce bilgileri e-Okul&apos;dan ve MEB duyurularından kontrol etmek senin sorumluluğundadır.
          Sitedeki bir bilgiye dayanarak verilen kararlardan doğabilecek sonuçlardan site sahibi sorumlu tutulamaz.
        </p>

        <h2>Kullanım</h2>
        <p>
          Siteyi kişisel ve eğitim amaçlı olarak ücretsiz kullanabilirsin. Siteyi aşırı yükleyecek otomatik isteklerde bulunmamanı,
          hizmetin işleyişini bozacak girişimlerde bulunmamanı rica ederiz. Sitenin kaynak kodu MIT lisansıyla paylaşılır.
        </p>

        <h2>Değişiklikler ve iletişim</h2>
        <p>
          Bu koşullar gerektiğinde güncellenebilir; güncel hâli her zaman bu sayfadadır. Sorun ya da önerin için{" "}
          <Link href="/iletisim/">iletişim sayfasını</Link> kullanabilirsin. Gizlilikle ilgili ayrıntılar{" "}
          <Link href="/gizlilik-politikasi/">gizlilik politikasında</Link>.
        </p>
      </div>
    </main>
  );
}
