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
          Tercih taslağın, karşılaştırma listen, girdiğin puan ya da yüzdelik dilim, kaydettiğin denemeler, seçtiğin il ve çerez tercihin yalnızca kendi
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
          <p>
            Site, giderlerini karşılamak için Google AdSense reklamları gösterir. Çerez bildiriminde kabul edersen Google ve iş
            ortakları, üçüncü taraf satıcı olarak çerez ya da benzeri teknolojilerle cihaz bilgisi toplayabilir ve bu siteye ve başka
            sitelere yaptığın ziyaretlere göre reklam sunabilir. Reddedersen reklam betiği hiç yüklenmez. Kişiselleştirilmiş reklamları{" "}
            <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Reklam Ayarları</a>&apos;ndan
            kapatabilirsin. Ayrıntılar <Link href="/cerez-politikasi/">çerez politikasında</Link>. Google&apos;ın verileri nasıl
            kullandığını{" "}
            <a href="https://policies.google.com/technologies/partner-sites?hl=tr" target="_blank" rel="noopener noreferrer">Google&apos;ın kendi sayfasında</a>{" "}
            okuyabilirsin.
          </p>
        ) : (
          <p data-testid="reklam-yok">
            Sitede şu anda reklam gösterilmiyor; reklam çerezi ya da seni siteden siteye izleyen bir betik yok. Reklam ileride açılırsa bu
            bölüm güncellenir ve çerez bildirimiyle senden onay istenir.
          </p>
        )}
        <p>
          Site, statik dosyalar olarak bir barındırma hizmeti üzerinden sunulur. Barındırma sağlayıcısı, her web sitesinde olduğu gibi
          teknik zorunluluk nedeniyle IP adresi ve tarayıcı bilgisi gibi erişim kayıtlarını tutabilir.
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
      </div>
    </main>
  );
}
