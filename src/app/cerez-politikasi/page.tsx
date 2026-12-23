import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { CerezTercihi } from "@/components/CerezTercihi";
import { REKLAM_ACIK, pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Çerez politikası – Lise Yolu",
  "Lise Yolu'nun tarayıcında tuttuğu yerel kayıtlar, reklam çerezlerinin durumu ve bu kayıtları nasıl silebileceğin.",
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
          <li><strong>lgs:puan</strong>, <strong>lgs:yuzdelik</strong>: girdiğin puan ve yüzdelik dilim,</li>
          <li><strong>lgs:denemeler</strong>: kaydettiğin deneme sonuçları,</li>
          <li><strong>lgs:gorunum</strong>: arama sonuçlarında seçtiğin görünüm (Kart ya da Tablo),</li>
          <li><strong>lgs:cerez</strong>: çerez bildirimindeki tercihin.</li>
        </ul>
        <p>
          Site bağlantı olmadan da açılsın diye sayfalarının ve okul verisinin bir kopyası tarayıcının önbelleğinde (Cache Storage) tutulur.
          Bu kopyada seninle ilgili bilgi yoktur.
        </p>
        <p>
          Bu kayıtlar yalnızca senin cihazında kalır, sunucuya gönderilmez ve seni tanımak için kullanılmaz. Silindiklerinde listen ve
          ayarların sıfırlanır.
        </p>
        <p data-testid="analitik">
          Ziyaret sayılarını toplu görmek için kullandığımız Cloudflare Web Analytics çerez kullanmaz ve tarayıcına bir şey kaydetmez;
          bu yüzden çerez bildirimindeki seçime bağlı değildir. Ayrıntılar{" "}
          <Link href="/gizlilik-politikasi/">gizlilik politikasında</Link>.
        </p>

        {REKLAM_ACIK ? (
          <>
            <h2>Reklam çerezleri (isteğe bağlı)</h2>
            <p>
              Sitenin giderleri Google AdSense reklamlarıyla karşılanır. Üçüncü taraf bir satıcı olarak Google, reklam göstermek ve
              ölçmek için çerez kullanır. Google&apos;ın reklam çerezleri, Google&apos;ın ve iş ortaklarının bu siteye ve internetteki
              başka sitelere yaptığın ziyaretlere göre reklam sunmasını sağlar. Bu çerezleri Google yerleştirir; içerikleri ve saklama
              süreleri Google&apos;ın politikalarına tabidir.
            </p>
            <p>
              Üçüncü taraf satıcılar ve reklam ağları da reklam sunarken çerez kullanabilir. Kişiselleştirilmiş reklamları{" "}
              <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Reklam Ayarları</a> sayfasından
              kapatabilirsin. Üçüncü taraf satıcıların çerezlerini{" "}
              <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">aboutads.info</a> adresinden
              devre dışı bırakabilirsin. Google&apos;ın iş ortağı sitelerdeki verileri nasıl kullandığı{" "}
              <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google&apos;ın bu sayfasında</a> anlatılır.
            </p>
            <p>İlk ziyaretinde çıkan bildirimde iki seçeneğin var:</p>
            <ul>
              <li><strong>Kabul et</strong>: zorunlu kayıtlara ek olarak reklam çerezlerine izin verirsin.</li>
              <li><strong>Reddet</strong>: reklam betiği hiç yüklenmez, reklam alanı çizilmez; site yalnızca yukarıdaki zorunlu kayıtları kullanır.</li>
            </ul>

            <h2>Tercihini nasıl değiştirirsin?</h2>
            <CerezTercihi />
            <p>
              Her sayfanın altındaki “Çerez tercihini değiştir” düğmesi de bildirimi yeniden açar. Tarayıcının ayarlarından bu sitenin verilerini silersen de bildirim yeniden çıkar. Tarayıcın üçüncü taraf çerezlerini
              tamamen engellemene de izin verir.
            </p>
          </>
        ) : (
          <>
            <h2>Reklam çerezi yok</h2>
            <p data-testid="reklam-yok">
              Bu sürümde reklam hizmeti etkin değil; reklam ya da izleme çerezi yüklenmez. Yukarıdaki zorunlu kayıtlar dışında
              tarayıcına bir şey yazılmaz. Reklam etkinleştirildiğinde bu sayfa güncellenir ve reklam betiği yüklenmeden önce senden onay istenir.
            </p>
          </>
        )}

        <p>
          Kişisel verilerle ilgili ayrıntılar için <Link href="/gizlilik-politikasi/">gizlilik politikasına</Link> bakabilirsin.
        </p>
        <p data-testid="son-guncelleme">Son güncelleme: 22 Aralık 2026.</p>
      </div>
    </main>
  );
}
