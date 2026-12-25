import Link from "next/link";
import { Fragment } from "react";
import { AdSlot } from "@/components/AdSlot";
import { SayfaBandi } from "@/components/Kabuk";
import { pageMeta } from "@/lib/site";
import { gunYaz, SINAV, TAKVIM } from "@/lib/takvim";
import { KAYNAK_YILI } from "@/lib/yil";

export const metadata = pageMeta(
  "LGS tercihi: sık sorulan sorular – Lise Yolu",
  "Kaç lise tercihi yapılır, yerel ve merkezî yerleştirme farkı, taban puan, boş kontenjan, nakil dönemleri ve yetenek sınavlı okullar: kısa yanıtlar.",
  "/sss/",
);

const RAPOR = `MEB ÖDSGM, ${KAYNAK_YILI} LGS Kapsamında İlk Yerleştirme Sonuç Raporu`;
const KILAVUZ = `MEB ${KAYNAK_YILI} Merkezî Sınav Başvuru ve Uygulama Kılavuzu, sınav takvimi`;
const EOKUL = "MEB e-Okul, Ortaöğretim Kurumları Taban Puan Bilgileri";
const TAKVIM_KAYNAK = `${TAKVIM.kaynak.ad}, ${SINAV.satir}. satır`;
/** [soru, yanıt, kaynak, bağlantı]: sayı ya da kural içeren her yanıtın altında kaynağı yazar */
const SORULAR: [string, string, string?, [string, string]?][] = [
  [`${TAKVIM.yil} LGS ne zaman?`,
    `MEB'in resmî ${TAKVIM.yil} sınav takvimine göre merkezî sınav ${gunYaz(SINAV.tarih!)} günü yapılacak. Başvuru, sonuç, tercih ve nakil tarihleri henüz açıklanmadı; MEB bunları ${TAKVIM.yil} başvuru ve uygulama kılavuzunda yayımlar.`,
    TAKVIM_KAYNAK, [`${TAKVIM.yil} LGS takvimi`, "/takvim/"]],
  ["LGS'de kaç lise tercihi yapabilirim?",
    "MEB'in 2026 kurallarına göre merkezî sınavla öğrenci alan okullardan en fazla 10 tercih yapabilirsin. Bunun yanında yerel yerleştirme için en fazla 5 okul seçersin. Merkezî tercih yapabilmek için yerel tercih yapmak zorunludur, yani iki listeyi birlikte hazırlaman gerekir.", RAPOR],
  ["Yerel yerleştirme ile merkezî yerleştirme arasındaki fark ne?",
    "Merkezî yerleştirme LGS puanınla yapılır ve Türkiye'nin her yerindeki sınavla öğrenci alan okulları tercih edebilirsin. Yerel yerleştirmede ise en fazla 5 okul seçersin; 2026 kurallarına göre yerel tercihlerinin ilk 3'ü kayıt alanındaki okullardan olmalı. Ayrıca yerel listende aynı türden (Anadolu, Mesleki ve Teknik Anadolu, Anadolu İmam Hatip) en fazla 3 okul bulunabilir.", RAPOR],
  ["Tercihlerimi hangi sırayla yazmalıyım?",
    "En çok gitmek istediğin okuldan başla ve isteğine göre sırala. Liste senin isteğini yansıtmalı; bu yüzden çok istediğin bir okulu “nasılsa tutmaz” diye alta yazmak sana bir şey kazandırmaz. Yine de listenin sonuna, puanının rahatça yettiği okulları eklemeyi unutma."],
  ["Puanım başka bir öğrenciyle eşit olursa ne olur?",
    "MEB'in 2026 yerleştirme raporuna göre puan eşitliğinde sırasıyla ortaöğretim başarı puanı (OBP), sonra 8., 7. ve 6. sınıf yıl sonu başarı puanı yüksek olan öğrenci öne geçer.", RAPOR],
  ["Sitedeki yüzdelik dilim neden “yaklaşık” yazıyor?",
    "MEB, okulların taban yüzdelik dilimini bu verinin alındığı e-Okul sayfasında yayımlamıyor. Bu yüzden yüzdeliği puandan biz hesaplıyoruz. Hesapta kullandığımız 2026 puan dağılımı eğrisi Altınordu İlçe MEM LGS Planlama Defteri ile MEB 2026 Merkezî Sınav Raporu'na dayanıyor. Eğrinin noktaları arasında kalan değerler ara değerle bulunduğu için sonuç küçük sapmalar gösterebilir. Okulları karşılaştırırken puanı esas al.", "Altınordu İlçe MEM LGS Planlama Defteri, s. 12; MEB 2026 Merkezî Sınav Raporu"],
  ["Puan hesaplayıcının verdiği puan kesin mi?",
    "Hayır, yaklaşıktır. MEB, puan hesabında kullanılan standart sapmaları yayımlamıyor. Biz bunları 2026 sınav raporundaki soru güçlüğü ve güvenirlik değerlerinden kestiriyoruz. Sonuç, gerçek puanına yakın bir tahmin verir. Resmî puanın her zaman MEB'in açıkladığı sonuç belgesindeki puandır.", "MEB 2026 Merkezî Sınav Raporu, Tablo 8, s. 15"],
  ["“Boş kontenjan” toplam kontenjan mı?",
    "Hayır. Sitede gördüğün sayı, e-Okul'da o an görünen güncel boş kontenjandır. Yerleştirme ve nakillerden sonra okulda kalan boş yer sayısını gösterir, okulun toplam kontenjanını göstermez. Toplam kontenjan bu kaynakta yok; onu MEB'in tercih dönemindeki duyurularından takip et.", EOKUL],
  ["Taban puan neden değişiyor, bazı okullarda neden çizgi var?",
    "Sitedeki taban puan, e-Okul'daki emsal puandır ve nakil dönemlerinde yeni öğrenciler yerleştikçe güncellenir. Bu yüzden ilk yerleştirmedeki taban puandan farklı olabilir. Çizgi (—) o program için e-Okul'da taban puan oluşmadığını gösterir. Eksik değeri tahminle doldurmuyoruz.", EOKUL],
  ["Nakil dönemleri ne zaman?",
    "2026 takviminde tercihler 13-24 Temmuz'da alındı, 1. nakil tercih başvuruları 5-7 Ağustos'ta, 2. nakil başvuruları 10-12 Ağustos'ta yapıldı. Takvim her yıl yeniden ilan edilir. Kendi tercih yılında MEB'in o yıl yayımladığı başvuru kılavuzunu esas al.", KILAVUZ],
  ["Güzel sanatlar ya da spor lisesini düşünüyorsam ne yapmalıyım?",
    "Yetenek sınavıyla öğrenci alan okullar (güzel sanatlar, spor gibi) kendi süreçlerini tercih ve yerleştirmeden önce tamamlar. Bu okullardan birine kesin kaydın yapılırsa diğer okul türlerini tercih edemezsin; kaydını iptal ettirirsen tercih yapabilirsin. Bu yüzden karar vermeden önce okulun sınav duyurusunu ve takvimini takip et.", "Altınordu İlçe MEM LGS Planlama Defteri, s. 11"],
  ["Pansiyon bilgisi neden yok?",
    "Sitedeki okul verisini aldığımız e-Okul sayfasında pansiyon ve toplam kontenjan bilgisi bulunmuyor. Tahmin yürütmek yerine bu bilgileri boş bırakıyoruz. Pansiyonlu bir okul arıyorsan okulun kendi sayfasına veya MEB'in tercih dönemindeki duyurularına bak.", EOKUL],
  ["Lise Yolu'nu telefonuma uygulama gibi ekleyebilir miyim?",
    "Evet. iPhone'da siteyi Safari'de aç, Paylaş düğmesine dokun ve “Ana Ekrana Ekle”yi seç. Android'de Chrome menüsünden “Ana ekrana ekle” ya da “Uygulamayı yükle”yi seç. Site bir kez açıldıktan sonra kayıtlı tercih listen, denemelerin ve son okunan okul verisi bağlantı olmadan da açılır."],
];

export default function Sayfa() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: SORULAR.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <SayfaBandi etiket="Rehber" baslik="Sık sorulan sorular" />
      <div className="metin">
        <p>
          Lise tercihi yaparken en çok merak edilen konuları burada topladık. Kuralları MEB&apos;in {KAYNAK_YILI} belgelerine göre yazdık; her yanıtın altında kaynağı var. Kullandığımız belgelerin listesi <Link href="/hakkinda/">hakkında</Link> sayfasında.
          Yeni yılın başvuru kılavuzu yayımlandığında onu esas al. Lise aramak için <Link href="/">ana sayfadaki aramayı</Link> kullanabilirsin.
        </p>
        {SORULAR.map(([q, a, k, b], i) => (
          <Fragment key={q}>
            {/* İçerik reklamı: bölümler arasında, en çok 2 (üçte bir ve üçte iki) */}
            {i > 0 && (i === Math.round(SORULAR.length / 3) || i === Math.round((SORULAR.length * 2) / 3)) && <AdSlot yer="icerik" />}
            <section>
              <h2>{q}</h2>
              <p>{a}</p>
              {k && <p className="-mt-2 text-sm text-soluk">Kaynak: {k}</p>}
              {b && <p><Link prefetch={false} href={b[1]}>{b[0]}</Link></p>}
            </section>
          </Fragment>
        ))}
      </div>
    </main>
  );
}
