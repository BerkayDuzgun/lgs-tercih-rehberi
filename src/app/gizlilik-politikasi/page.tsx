import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { REKLAM_ACIK, pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Gizlilik politikası – Lise Yolu",
  "Lise Yolu'nun tarayıcında sakladığı bilgiler, toplamadığı veriler, çerezsiz ziyaret istatistiği, reklam hizmetlerinin durumu ve KVKK kapsamındaki hakların.",
  "/gizlilik-politikasi/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Yasal" baslik="Gizlilik politikası" />
      <div className="metin">
        <p>
          Bu sayfa, Lise Yolu&apos;nu kullanırken hangi bilgilerin nerede tutulduğunu açıklar. Kısaca: üyelik yok, form yok,
          girdiğin puan ve tercihler bize gönderilmez.
        </p>

        <h2>Tarayıcında saklanan bilgiler</h2>
        <p>
          Tercih taslağın, karşılaştırma listen, girdiğin puan ya da yüzdelik dilim, kaydettiğin denemeler ve çerez tercihin yalnızca kendi
          tarayıcının yerel depolama alanında (localStorage), “lgs:” önekiyle saklanır. Bu bilgiler hiçbir sunucuya iletilmez;
          biz de göremeyiz. Başka bir cihaza ya da tarayıcıya geçtiğinde listen oraya taşınmaz.
        </p>
        <p>
          Bu bilgileri silmek istersen tarayıcının ayarlarından bu sitenin verilerini temizlemen yeterli. Gizli sekmede gezerken
          kayıtlar sekme kapanınca silinir.
        </p>

        <h2>Kişisel veri toplamıyoruz</h2>
        <p>
          Sitede ad, okul, T.C. kimlik numarası, telefon gibi bilgileri isteyen bir form yoktur. Puan hesaplama tamamen senin
          cihazında yapılır. Bize e-postayla yazarsan, gönderdiğin bilgiler yalnızca mesajını yanıtlamak için kullanılır.
        </p>

        <h2>Ziyaret istatistikleri</h2>
        <p data-testid="analitik">
          Kaç kişinin hangi sayfaları açtığını toplu olarak görmek için Cloudflare Web Analytics kullanıyoruz. Bunun için sayfalara
          Cloudflare&apos;in küçük bir ölçüm betiği eklenir. Bu betik çerez kullanmaz, tarayıcına bir şey kaydetmez ve seni
          ziyaretten ziyarete tanıyacak bir kimlik oluşturmaz. Biz yalnızca sayfa görüntüleme sayısı, ziyaretçinin geldiği ülke,
          tarayıcı türü ve sayfaların açılma hızı gibi toplu sayıları görürüz. Bu bilgilerle kişisel profil çıkarılmaz, reklam için
          kullanılmaz. Ayrıntılar{" "}
          <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare&apos;in gizlilik politikasında</a>.
        </p>

        <h2>Reklam ve üçüncü taraf hizmetler</h2>
        {REKLAM_ACIK ? (
          <>
            <p data-testid="reklam-var">
              Sitede, giderlerini karşılamak için Google AdSense reklamları gösterilebilir. Reklam betiği ve reklam çerezleri yalnızca çerez
              bildiriminde “Kabul et”i seçersen yüklenir; reddedersen ya da henüz seçim yapmadıysan yüklenmez ve reklam alanı çizilmez.
            </p>
            <p>
              Kabul edersen Google dahil üçüncü taraf satıcılar, bu siteye ve başka sitelere önceki ziyaretlerine göre reklam sunmak için
              çerez kullanabilir. Google&apos;ın reklam çerezleri, Google&apos;ın ve iş ortaklarının sana bu siteye ve internetteki başka
              sitelere yaptığın ziyaretlere göre reklam göstermesini sağlar. Kişiselleştirilmiş reklamları{" "}
              <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Reklam Ayarları</a> sayfasından kapatabilirsin; üçüncü taraf satıcıların
              kişiselleştirilmiş reklam çerezlerini{" "}<a href="https://www.aboutads.info/choices" target="_blank" rel="noopener noreferrer">www.aboutads.info/choices</a> adresinden
              devre dışı bırakabilirsin. Google&apos;ın iş ortağı sitelerdeki verileri nasıl kullandığı{" "}
              <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google&apos;ın bu sayfasında</a> anlatılır.
            </p>
            <p>
              Onayını istediğin zaman geri alabilirsin: her sayfanın altındaki “Çerez tercihini değiştir” düğmesine dokun ya da{" "}
              <Link href="/cerez-politikasi/">çerez politikasındaki</Link> “Seçimimi değiştir” düğmesini kullan.
            </p>
          </>
        ) : (
          <p data-testid="reklam-yok">
            Bu sürümde reklam hizmeti etkin değil; reklam çerezi ya da seni siteden siteye izleyen bir betik yüklenmez. Reklam
            etkinleştirildiğinde bu bölüm güncellenir ve reklam betiği yüklenmeden önce çerez bildirimiyle senden onay istenir.
          </p>
        )}
        <p>
          Site, statik dosyalar olarak bir barındırma hizmeti üzerinden sunulur. Barındırma sağlayıcısı, her web sitesinde olduğu gibi
          teknik zorunluluk nedeniyle IP adresi ve tarayıcı bilgisi gibi erişim kayıtlarını tutabilir.
        </p>

        <h2>Android uygulaması</h2>
        <p data-testid="android-uygulama">
          Lise Yolu&apos;nun Google Play&apos;deki Android uygulaması ayrı bir program değildir: bu siteyi telefonundaki Chrome tarayıcısı
          üzerinden (Trusted Web Activity ile) tam ekran açar. Uygulama kendi başına veri toplamaz ve bize ek bir bilgi göndermez.
          Tercih taslağın, puanın ve diğer kayıtların bu sayfada anlatıldığı gibi tarayıcının yerel depolama alanında kalır. Çerez ve
          reklam tercihlerin de sitedekiyle aynıdır; uygulamada yaptığın seçim sitedeki çerez bildirimiyle aynı şekilde işler.
          Uygulamayı indirmen ve güncellemenle ilgili bilgiler Google Play&apos;in kendi koşullarına tabidir.
        </p>

        <h2>KVKK kapsamındaki hakların</h2>
        <p>
          6698 sayılı Kişisel Verilerin Korunması Kanunu&apos;nun 11. maddesi uyarınca kişisel verilerinin işlenip işlenmediğini öğrenme,
          bilgi talep etme, düzeltilmesini ya da silinmesini isteme gibi hakların vardır. Bu hakları kullanmak için{" "}
          <Link href="/iletisim/">iletişim sayfasındaki</Link> adresten bize ulaşabilirsin. 18 yaşından küçüksen bu konuları velinle
          birlikte değerlendirmeni öneririz.
        </p>

        <h2>Değişiklikler</h2>
        <p>
          Siteye yeni bir hizmet eklenirse bu metni güncelleriz. Önemli bir değişiklik olduğunda çerez tercihini yeniden sorabiliriz.
        </p>
        <p data-testid="son-guncelleme">Son güncelleme: 24 Aralık 2026.</p>
      </div>
    </main>
  );
}
