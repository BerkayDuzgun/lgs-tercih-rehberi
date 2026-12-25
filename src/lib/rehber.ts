/**
 * Rehber sayfaları: yalnız data/raw altındaki resmî belgelerden doğrulanan bilgiler.
 * Her bölümün altında kaynağı (belge, sayfa/madde) yazar. Belgeler arasında fark olan konu yazılmaz ya da farkı söyler.
 * Yeni yılda o yılın belgeleriyle yeniden gözden geçirilmeli.
 */

import { sayiYaz, tarihYaz, yuzdeYaz } from "./bicim";
import { yuzdelik } from "./hesap";
import { TURLER, type OkulTuru } from "./okul";
import { TAKVIM } from "./takvim";
import { VERI } from "./yerVerisi";

/** Belgeler: ad ve yayım zamanı */
const BELGE = {
  kilavuz: "MEB, Sınavla Öğrenci Alacak Ortaöğretim Kurumlarına İlişkin Merkezî Sınav Başvuru ve Uygulama Kılavuzu (2026)",
  sinavRaporu: "MEB ÖDSGM, 2026 LGS Kapsamında Merkezî Sınav Raporu (2026)",
  yerlestirme: "MEB ÖDSGM, 2026 LGS Kapsamında İlk Yerleştirme Sonuç Raporu (Ağustos 2026)",
  kocaeli: "Kocaeli İl Millî Eğitim Müdürlüğü, 2026 LGS Tercih Rehberi (2026)",
  altinordu: "Altınordu İlçe Millî Eğitim Müdürlüğü, 2026 LGS Planlama Defteri (2026)",
  /** Belge değil, canlı sorgu ekranı: okuma tarihi veriden */
  eokul: `MEB e-Okul, Ortaöğretim Kurumları Taban Puan Bilgileri sorgu ekranı (belge değil, canlı sayfa; son okuma ${tarihYaz(VERI.okundu)})`,
} as const;

/** Metin parçası: düz metin ya da [bağlantı metni, iç yol] */
export type Parca = string | [string, string];
interface Bolum { baslik: string; metin: Parca[][]; liste?: Parca[][]; kaynak: string }
export interface RehberSayfasi {
  slug: string; baslik: string; title: string; description: string; ozet: string;
  bolumler: Bolum[]; ilgili: [string, string][];
}

/** Lise türleri sayfası: her türün sayıları veriden hesaplanır (elle yazılmaz) */
const TUR_SIRASI: OkulTuru[] = ["fen", "sosyal", "anadolu", "imam-hatip", "mesleki"];
function turOzeti(t: OkulTuru) {
  const l = VERI.programlar.filter((p) => p.tur === t);
  const d = l.flatMap((p) => (p.taban == null ? [] : [yuzdelik(p.taban)])).sort((a, b) => a - b);
  const dil = new Map<string, number>();
  for (const p of l) if (p.dil) dil.set(p.dil, (dil.get(p.dil) ?? 0) + 1);
  const diller = [...dil].sort((a, b) => b[1] - a[1]);
  return {
    n: l.length, okul: new Set(l.map((p) => p.kod)).size, il: new Set(l.map((p) => p.il)).size,
    hazirlik: l.filter((p) => p.hazirlik).length, diller, orta: d.length ? d[Math.floor(d.length / 2)]! : null, iyi: d[0] ?? null, geri: d.at(-1) ?? null,
  };
}
const SOS = turOzeti("sosyal"), ANA = turOzeti("anadolu");
const turSatiri = (t: OkulTuru): Parca[] => {
  const o = turOzeti(t);
  const dil = o.diller.length === 1 ? `hepsinde ${o.diller[0]![0]}` : `${o.diller.slice(0, 3).map(([a, n]) => `${a} ${sayiYaz(n)}`).join(", ")}${o.diller.length > 3 ? ` ve ${o.diller.length - 3} dil daha` : ""}`;
  return [`${TURLER[t].ad}: ${sayiYaz(o.okul)} okulda ${sayiYaz(o.n)} program, ${sayiYaz(o.il)} ilde. Hazırlık sınıfı ${sayiYaz(o.hazirlik)} programda var. Yabancı dil: ${dil}. `
    + (o.orta == null ? "Tabanı oluşan program yok." : `Ortadaki program ≈ ${yuzdeYaz(o.orta)} dilimden öğrenci alıyor; en iyisi ≈ ${yuzdeYaz(o.iyi)}, en geridekisi ≈ ${yuzdeYaz(o.geri)}.`)];
};

/** Son gözden geçirme günü (site haritası lastmod) */
export const REHBER_TARIHI = "2026-12-22";

export const REHBER: RehberSayfasi[] = [
  {
    slug: "lgs-tercih-nasil-yapilir",
    baslik: "LGS tercihi nasıl yapılır?",
    title: "LGS tercihi nasıl yapılır? 2026 adım adım – Lise Yolu",
    description: "LGS tercihi adım adım: önce yerel, sonra merkezî ve pansiyonlu okul tercihi; kaç tercih hakkı var, eşitlikte kim öne geçer, 2026 takvimi. Kaynaklı.",
    ozet: "Tercih e-Okul'dan yapılır. Önce yerel yerleştirme ekranı, sonra merkezî sınavla öğrenci alan okullar ve pansiyonlu okullar gelir.",
    bolumler: [
      {
        baslik: "Tercih nereden yapılır?",
        metin: [["Resmî tercih işlemleri e-Okul sistemi üzerinden yapılır. MEB'in Rota Maarif LGS okul arama ekranında ya da bu sitede hazırladığın liste bir ön hazırlıktır, resmî tercih yerine geçmez. Tercihlerini e-Okul'da kontrol etmen ve okul müdürlüğü onayının tamamlandığından emin olman gerekir."]],
        kaynak: `${BELGE.kocaeli}, s. 5 ve s. 15`,
      },
      {
        baslik: "Kaç tercih hakkın var?",
        metin: [["2026 kurallarına göre üç ayrı ekrandan tercih yapılır:"]],
        liste: [
          ["Yerel yerleştirme: en fazla 5 okul. İlk 3 tercih kendi kayıt alanındaki okullardan olmalı. Aynı türden (Anadolu lisesi, mesleki ve teknik Anadolu lisesi, Anadolu imam hatip lisesi) en fazla 3 okul seçilebilir."],
          ["Merkezî sınavla öğrenci alan okullar: en fazla 10 okul. Yerleştirme LGS puanı üstünlüğüne ve tercih sırasına göre yapılır."],
          ["Pansiyonlu okullar: en fazla 5 okul."],
        ],
        kaynak: `${BELGE.yerlestirme}, s. 8; ${BELGE.kocaeli}, s. 4 ve s. 16; ${BELGE.altinordu}, s. 10-11`,
      },
      {
        baslik: "Önce yerel tercih: zorunlu",
        metin: [["Merkezî sınava girenler dahil bütün öğrenciler yerel yerleştirme tercihi yapmak zorundadır. Yerel yerleştirme ekranından tercih yapılmazsa merkezî sınavla öğrenci alan okulların ve pansiyonlu okulların tercih ekranı açılmaz. Yerel yerleştirmenin ölçütleri ve okul başarı puanı: ", ["yerel yerleştirme rehberi", "/rehber/yerel-yerlestirme-nasil-yapilir/"], "."]],
        kaynak: `${BELGE.kocaeli}, s. 4`,
      },
      {
        baslik: "Yerel ekrandaki renkler ne demek?",
        metin: [["Yerel yerleştirme ekranında okullar renkle ayrılır:"]],
        liste: [
          ["Yeşil: ikamet adresinin bulunduğu kayıt alanındaki okullar."],
          ["Mavi: ikamet adresine göre komşu kayıt alanındaki okullar."],
          ["Kırmızı: kayıt alanı ve komşu kayıt alanı dışındaki, il içi ya da il dışı okullar. Yerleştirmede en son önceliğe sahiptir."],
        ],
        kaynak: `${BELGE.kocaeli}, s. 4; ${BELGE.altinordu}, s. 10-11`,
      },
      {
        baslik: "Puanlar eşitse kim öne geçer?",
        metin: [["Merkezî yerleştirmede puan eşitliğinde sırasıyla okul başarı puanı, 8., 7. ve 6. sınıf yıl sonu başarı puanı, 8. sınıfta özürsüz devamsızlık yapılan gün sayısının azlığı, tercih önceliği ve doğum tarihine göre yaşı küçük olma dikkate alınır."]],
        kaynak: `${BELGE.kocaeli}, s. 4`,
      },
      {
        baslik: "2026 takvimi",
        metin: [["2026'da merkezî sınav puanları ve tercihe esas kontenjan tabloları 10 Temmuz'da ilan edildi; tercihler 13 Temmuz'da alınmaya başlandı. Yerleştirme sonuçları ve boş kontenjanlar 5 Ağustos'ta açıklandı. Ardından iki nakil dönemi geldi: ",
          ["nakil ve boş kontenjan rehberi", "/rehber/nakil-bos-kontenjan-emsal-puan/"], ". Takvim her yıl yeniden ilan edilir; kendi yılında MEB'in o yıl yayımladığı kılavuzu esas al. Yeni yılın açıklanan tarihleri: ",
          [`${TAKVIM.yil} LGS takvimi`, "/takvim/"], "."]],
        kaynak: `${BELGE.kilavuz}, tercih ve yerleştirme takvimi, s. 19; ${BELGE.yerlestirme}, Şekil 1`,
      },
      {
        baslik: "Listeyi hazırlarken",
        metin: [["Yalnızca puana bakma: yüzdelik dilim önceki yıl verileriyle kıyaslarken daha dengeli bir göstergedir. Listeyi başarı sırasına göre değil, gerçekten istediğin okul sırasına göre kur. Ulaşım, pansiyon, yabancı dil, okul türü ve alanı da birlikte değerlendir. Geçmiş yıl verileri yerleşme garantisi vermez."]],
        kaynak: `${BELGE.kocaeli}, s. 1, s. 2 ve s. 15`,
      },
    ],
    ilgili: [["Liseleri dilimine göre ara", "/"], ["Tercih taslağını hazırla", "/tercihlerim/"], ["Yüzdelik dilim nedir?", "/rehber/yuzdelik-dilim-nedir/"], ["Sık sorulan sorular", "/sss/"]],
  },
  {
    slug: "yerel-yerlestirme-nasil-yapilir",
    baslik: "Yerel yerleştirme nedir, nasıl yapılır?",
    title: "LGS yerel yerleştirme nedir, nasıl yapılır? – Lise Yolu",
    description: "Yerel yerleştirme (adrese göre) nedir, kaç tercih yapılır, kayıt alanı, OBP ve devamsızlığa göre nasıl sıralanır? 2026 MEB raporu ve rehberlere göre.",
    ozet: "Sınava girsen de girmesen de ilk adım yerel yerleştirmedir: öğrenciler kayıt alanı, okul başarı puanı ve devamsızlığa göre sıralanarak okullara yerleştirilir.",
    bolumler: [
      {
        baslik: "Yerel yerleştirme nedir?",
        metin: [["Liselere geçişte üç yöntem vardır: merkezî sınav puanına dayalı yerleştirme, yerel yerleştirme ve yetenek sınavına dayalı yerleştirme. Yerel yerleştirmede öğrenciler, il ve ilçe millî eğitim müdürlüklerinin okulların türü, kontenjanı ve konumuna göre oluşturduğu ortaöğretim kayıt alanlarındaki okullara yerleştirilir. Bunda öğrencinin ikamet adresi, okul başarı puanı ve okula özürsüz devamsızlık yaptığı gün sayısının azlığı esas alınır."]],
        kaynak: `${BELGE.yerlestirme}, s. 6 ve Şekil 2, s. 8`,
      },
      {
        baslik: "Yerel tercih zorunlu mu?",
        metin: [["Evet. Merkezî sınava girenler dahil bütün öğrenciler yerel yerleştirmeyle öğrenci alan okulları tercih etmek zorundadır. Tercihlerde ilk adım yerel yerleştirme ekranıdır; bu ekrandan tercih yapılmazsa merkezî sınavla öğrenci alan okulların ve pansiyonlu okulların tercih ekranı açılmaz."], ["Bir istisna var: yetenek sınavıyla (güzel sanatlar, spor vb.) bir okula kesin kaydı yapılan öğrenciler, kaydını iptal ettirmedikçe diğer okul türlerini tercih edemez."]],
        kaynak: `${BELGE.kocaeli}, s. 4; ${BELGE.yerlestirme}, Şekil 2, s. 8; ${BELGE.altinordu}, s. 11`,
      },
      {
        baslik: "Kaç okul tercih edilir?",
        metin: [["Yerel yerleştirmede en fazla 5 okul tercih edilebilir; ilk 3 tercih öğrencinin kendi kayıt alanındaki okullardan olmalıdır. Aynı okul türünden (Anadolu lisesi, mesleki ve teknik Anadolu lisesi, Anadolu imam hatip lisesi) en fazla 3 okul seçilebilir."]],
        kaynak: `${BELGE.yerlestirme}, Şekil 2, s. 8; ${BELGE.kocaeli}, s. 4`,
      },
      {
        baslik: "Yerleştirme neye göre yapılır?",
        metin: [["Kayıt alanlarındaki okullara yerel yerleştirme şu sırayla yapılır:"]],
        liste: [["1. Kayıt alanı"], ["2. Okul başarı puanı (OBP) üstünlüğü"], ["3. Okula özürsüz devamsızlık yapılan gün sayısının azlığı"], ["Eşitlik olursa sırasıyla 8., 7. ve 6. sınıftaki yıl sonu başarı puanı (YBP) üstünlüğüne bakılır."]],
        kaynak: `${BELGE.yerlestirme}, Şekil 2, s. 8 ve s. 6`,
      },
      {
        baslik: "Okul başarı puanı (OBP) nasıl hesaplanır?",
        metin: [["OBP, öğrencinin ortaokul boyunca gösterdiği genel akademik başarının puan karşılığıdır. 6., 7. ve 8. sınıftaki yıl sonu başarı puanlarının (YBP) aritmetik ortalamasıdır: OBP = (6. sınıf YBP + 7. sınıf YBP + 8. sınıf YBP) ÷ 3."]],
        kaynak: `${BELGE.altinordu}, s. 10`,
      },
      {
        baslik: "Kayıt alanı ve ekrandaki renkler",
        metin: [["Yerel yerleştirme ekranında okullar üç renkle ayrılır: yeşil, ikamet adresinin bulunduğu kayıt alanındaki okullar; mavi, ikamet adresine göre komşu kayıt alanındaki okullar; kırmızı, kayıt alanı ve komşu kayıt alanı dışındaki il içi ya da il dışı okullar. Yerleştirmede öncelik kayıt alanındaki öğrencilere verilir; kırmızı okullar en son önceliğe sahiptir. Renklerin ayrıntısı sitemizdeki ", ["LGS tercih rehberinde", "/rehber/lgs-tercih-nasil-yapilir/#yerel-ekrandaki-renkler-ne-demek"], "."]],
        kaynak: `${BELGE.kocaeli}, s. 4; ${BELGE.altinordu}, s. 10-11`,
      },
      {
        baslik: "2026'da yerel yerleştirme sayılarla",
        metin: [["2026 ilk yerleştirmesinde yerel yerleştirmede kontenjan 1.060.709, tercih yapan öğrenci 839.112, yerleşen öğrenci 772.849 oldu; ilk yerleştirmede doluluk oranı %72,86'ya yükseldi (2025'te %70,37). Aynı yıl merkezî sınav puanıyla 190.473 öğrenci yerleşti ve bu okullarda doluluk %95,76 oldu."]],
        kaynak: `${BELGE.yerlestirme}, Tablo 2 ve Tablo 3, s. 10-11`,
      },
      {
        baslik: "Bu sitede yerel okullar neden yok?",
        metin: [["Sitedeki okul listesi, e-Okul'un “Ortaöğretim Kurumları Taban Puan Bilgileri” sayfasındaki, merkezî sınavla öğrenci alan programlardan oluşur. Yalnızca yerel yerleştirmeyle (adrese göre) öğrenci alan okul ve programlar bu listede yoktur; onları tercih döneminde e-Okul'daki yerel yerleştirme ekranında renkleriyle görürsün. MEB'in Rota Maarif aramasında okullar sınavlı/sınavsız olarak süzülebilir; orada hazırlanan örnek liste resmî başvuru değildir, resmî tercih e-Okul'dan yapılır. Merkezî tercihlerin için ", ["liseleri dilimine göre ara", "/"], "."]],
        kaynak: `${BELGE.eokul}; ${BELGE.kocaeli}, s. 4 ve s. 5`,
      },
    ],
    ilgili: [["LGS tercihi nasıl yapılır?", "/rehber/lgs-tercih-nasil-yapilir/"], ["Lise türleri ve farkları", "/rehber/lise-turleri/"], ["Tercih taslağını hazırla", "/tercihlerim/"]],
  },
  {
    slug: "lgs-puani-nasil-hesaplanir",
    baslik: "LGS puanı nasıl hesaplanır?",
    title: "LGS puanı nasıl hesaplanır? Net ve katsayılar – Lise Yolu",
    description: "LGS puan hesabı: net = doğru − yanlış ÷ 3, standart puan, ders katsayıları (4 ve 1), 100–500 ölçeği ve muafiyet. MEB 2026 kılavuzuna göre.",
    ozet: "Her dersin neti standart puana çevrilir, katsayıyla çarpılır, toplanır ve 100 ile 500 arasındaki puana dönüştürülür.",
    bolumler: [
      {
        baslik: "1. Net: 3 yanlış 1 doğruyu götürür",
        metin: [["Her dersin ham puanı, o dersteki doğru sayısından yanlış sayısının üçte biri çıkarılarak bulunur. Boş bırakılan sorular neti etkilemez. Örneğin 18 doğru ve 3 yanlış 17 net eder."]],
        kaynak: `${BELGE.kilavuz}, md. 11(a)-(b), s. 13`,
      },
      {
        baslik: "2. Standart puan",
        metin: [["Her dersin ham puanı, o dersi çözen bütün öğrencilerin ortalaması 50, standart sapması 10 olacak biçimde standart puana çevrilir. Bu yüzden aynı net, sınavın zorluğuna göre farklı puan edebilir."]],
        kaynak: `${BELGE.kilavuz}, md. 11(c)-(d), s. 13; formül md. 11.1, s. 14`,
      },
      {
        baslik: "3. Ders katsayıları",
        metin: [["Standart puanlar ders katsayısıyla çarpılır:"]],
        liste: [["Türkçe, matematik, fen bilimleri: 4"], ["T.C. inkılap tarihi ve Atatürkçülük, din kültürü ve ahlak bilgisi, yabancı dil: 1"]],
        kaynak: `${BELGE.kilavuz}, md. 11(e), Tablo-2, s. 13`,
      },
      {
        baslik: "4. 100–500 puan",
        metin: [["Katsayıyla çarpılan puanlar toplanır (toplam ağırlıklı standart puan). Bu toplam, en küçüğü 100, en büyüğü 500 olacak biçimde ölçeklenir: puan = 100 + 400 × (senin toplamın − en küçük toplam) ÷ (en büyük toplam − en küçük toplam)."]],
        kaynak: `${BELGE.kilavuz}, md. 11(g) ve md. 11.2, s. 14`,
      },
      {
        baslik: "Muafiyet varsa",
        metin: [["Din kültürü ve ahlak bilgisi ya da yabancı dil dersinden muaf olan öğrencinin o dersten puanı, diğer derslerindeki başarısı oranında hesaplanır: diğer derslerin ağırlıklı puan toplamı, o derslerden alınabilecek en yüksek toplama bölünür ve muaf olunan dersten alınabilecek en yüksek puanla çarpılır."]],
        kaynak: `${BELGE.kilavuz}, md. 11(f), s. 13 ve md. 11.3, s. 15`,
      },
      {
        baslik: "Sınavın düzeni ve 2026 sayıları",
        metin: [["Sınav iki oturumdur: sözel bölüm (Türkçe, inkılap tarihi, din kültürü, yabancı dil) 50 soru ve 75 dakika, sayısal bölüm (matematik, fen bilimleri) 40 soru ve 80 dakika. 2026'da 994.358 öğrenci sınava katıldı ve 452 öğrenci bütün soruları doğru yanıtlayarak 500 tam puan aldı."]],
        kaynak: `${BELGE.kilavuz}, md. 9 Tablo-1 ve md. 10; ${BELGE.sinavRaporu}, Tablo 2 ve bölüm 2.4`,
      },
      {
        baslik: "Hesaplayıcımız neden yaklaşık?",
        metin: [["Standart puan için her dersin o yılki ortalaması ve standart sapması gerekir; MEB bunları yayımlamıyor. ", ["Puan hesaplayıcımız", "/hesapla/"], " bu değerleri 2026 sınav raporundaki soru güçlüğü ve güvenirlik değerlerinden kestirir. Resmî puanın MEB'in açıkladığı sonuç belgesindeki puandır."]],
        kaynak: `${BELGE.sinavRaporu}, Tablo 8 (madde güçlüğü ve güvenirlik), s. 15`,
      },
    ],
    ilgili: [["Netlerinden puanını hesapla", "/hesapla/"], ["Yüzdelik dilim nedir?", "/rehber/yuzdelik-dilim-nedir/"], ["LGS tercihi nasıl yapılır?", "/rehber/lgs-tercih-nasil-yapilir/"], ["Sınav günü, sonuç ve itiraz", "/rehber/lgs-sinav-gunu-sonuc-itiraz/"]],
  },
  {
    slug: "yuzdelik-dilim-nedir",
    baslik: "LGS yüzdelik dilim nedir?",
    title: "LGS yüzdelik dilim nedir, neden önemli? – Lise Yolu",
    description: "Yüzdelik dilim, sınava girenler arasındaki yerini gösterir. Tercihte neden puandan daha sağlıklı, %1 kaç öğrenci eder, sitedeki dilim nasıl hesaplanır?",
    ozet: "Yüzdelik dilim, sınava girenler arasındaki yerini gösterir; küçük sayı daha iyi bir sıra demektir.",
    bolumler: [
      {
        baslik: "Yüzdelik dilim ne gösterir?",
        metin: [["Yüzdelik dilim, öğrencinin sınava girenler arasındaki konumunu gösterir. 2026'da sınava 994.358 öğrenci katıldı."], ["Sitenin açıklaması: %3'lük dilimde olmak, en yüksek puanlı %3'lük grubun içinde olmak demektir; sayı küçüldükçe sıra iyileşir. 994.358 öğrencide %1'lik dilim yaklaşık 9.940 öğrenciye karşılık gelir."]],
        kaynak: `Tanım: ${BELGE.kocaeli}, s. 2; öğrenci sayısı: ${BELGE.sinavRaporu}, Tablo 2. Açıklama ve hesap sitenin`,
      },
      {
        baslik: "Neden puandan daha sağlıklı?",
        metin: [["Yüzdelik dilim öğrencinin sınava girenler arasındaki konumunu gösterdiği için önceki yıl okul verileriyle kıyaslamada daha sağlıklı bir göstergedir. Yine de tercih yoğunluğu, kontenjanlar ve tercih sıraları sonuçları değiştirebilir; geçmiş yıl verileri yerleşme garantisi vermez."], ["Sitenin açıklaması: puan her yıl o yılki sınava göre standartlaştırılır (", ["puan hesabı", "/rehber/lgs-puani-nasil-hesaplanir/"], "), bu yüzden aynı puan başka bir yılda başka bir sıraya karşılık gelebilir."]],
        kaynak: `${BELGE.kocaeli}, s. 1, s. 2, s. 5 ve s. 15; açıklama sitenin`,
      },
      {
        baslik: "Sitedeki dilim nasıl hesaplanıyor?",
        metin: [["e-Okul'un taban puan sayfasında yüzdelik dilim yok ve MEB ülke geneli puan–yüzdelik tablosu yayımlamıyor. Bu yüzden dilimi puandan, sitenin kendi yaklaşık yöntemiyle hesaplıyoruz:"]],
        liste: [
          ["Altınordu İlçe MEM defterindeki (bölüm d, “Ortaöğretime Yerleştirme Yüzdelik Dilimleri ve Taban Puanları”, s. 12) Ordu okullarının 2026 taban puanı ve taban yüzdelik dilimi çiftlerini, ülke geneli puan–yüzdelik eğrisinin noktaları olarak kullanıyoruz."],
          ["500 puan ucunu MEB sınav raporundan türetiyoruz: 994.358 öğrenciden 452'si tam puan aldı, yani yaklaşık %0,045 (bölüm 2.4 ve Tablo 2)."],
          ["100 puanın %100'e karşılık geldiği uç noktası bizim varsayımımızdır."],
          ["Noktaların arasındaki değerler ara değerle bulunur. Bu yüzden sitede dilimin yanında hep “yaklaşık” yazar; resmî dilim MEB'in sonuç belgesindekidir. Puanını biliyorsan ", ["hesaplayıcıda dilimini bulabilirsin", "/hesapla/"], "."],
        ],
        kaynak: `Yöntem sitenin; noktalar: ${BELGE.altinordu}, bölüm d, s. 12 ve ${BELGE.sinavRaporu}, bölüm 2.4 ve Tablo 2`,
      },
    ],
    ilgili: [["Dilimine göre liseleri ara", "/"], ["LGS puanı nasıl hesaplanır?", "/rehber/lgs-puani-nasil-hesaplanir/"], ["İllere göre taban puanları", "/il/"]],
  },
  {
    slug: "nakil-bos-kontenjan-emsal-puan",
    baslik: "Nakil, boş kontenjan ve emsal puan",
    title: "LGS nakil, boş kontenjan ve emsal puan nedir? – Lise Yolu",
    description: "LGS nakil dönemleri ne zaman, nakilde yeniden tercih yapılabilir mi, e-Okul'daki boş kontenjan ve emsal puan ne anlama gelir? 2026 MEB takvimiyle.",
    ozet: "İlk yerleştirmeden sonra iki nakil dönemi açılır; e-Okul'daki boş kontenjan ve emsal puan bu dönemlerde değişir.",
    bolumler: [
      {
        baslik: "Nakil dönemleri (2026)",
        metin: [["İlk yerleştirme sonuçları ve boş kontenjanlar 5 Ağustos 2026'da ilan edildi. Ardından:"]],
        liste: [["1. nakil tercih başvuruları 5-7 Ağustos, sonuçlar 10 Ağustos"], ["2. nakil tercih başvuruları 10-12 Ağustos, sonuçlar 14 Ağustos"]],
        kaynak: `${BELGE.kilavuz}, tercih ve yerleştirme takvimi, s. 19; ${BELGE.yerlestirme}, Şekil 1`,
      },
      {
        baslik: "Nakilde yeniden tercih yapılabilir mi?",
        metin: [["Evet. İlk yerleştirmede istediğin okula yerleşemezsen yerleştirmeye esas nakil dönemlerinde yeniden tercih yapabilirsin. Bu süreçte boş kontenjanlara bakılmaksızın tercih başvurusu yapılabilir."]],
        kaynak: `${BELGE.kocaeli}, s. 16`,
      },
      {
        baslik: "Hiçbir yere yerleşemeyenler",
        metin: [["Nakillerden sonra hiçbir okula yerleşemeyen öğrenciler için boş kalan kontenjanlara il/ilçe öğrenci yerleştirme ve nakil komisyonlarınca yerleştirme yapılır. Bu tarihler belgelerde farklı geçiyor: MEB'in 2026 başvuru kılavuzundaki takvimde başvurular 17-21 Ağustos, tamamlanma 24 Ağustos; daha sonra yayımlanan Ağustos 2026 tarihli ilk yerleştirme raporunda ve Kocaeli İl MEM rehberinde başvurular 17-26 Ağustos, tamamlanma 28 Ağustos. Daha yeni olan rapordaki tarihlerdir."]],
        kaynak: `${BELGE.kilavuz}, takvim, s. 19; ${BELGE.yerlestirme}, Şekil 1, s. 7; ${BELGE.kocaeli}, s. 3`,
      },
      {
        baslik: "e-Okul'daki boş kontenjan ne demek?",
        metin: [["Sitede gördüğün “boş yer”, e-Okul'un taban puan sayfasında o an görünen boş kontenjandır: yerleştirme ve nakillerden sonra programda kalan yer sayısı. Okulun toplam kontenjanı değildir; toplam kontenjan bu kaynakta yok."]],
        kaynak: `${BELGE.eokul}`,
      },
      {
        baslik: "Emsal puan ne demek?",
        metin: [["Sitedeki taban puan, e-Okul'da “Emsal Puan” olarak görünen değerdir (hazırlık sınıflı programlarda “Hazırlık Puan”). Nakil dönemlerinde yeni öğrenciler yerleştikçe güncellenir, bu yüzden ilk yerleştirmedeki tabandan farklı olabilir. Puan oluşmamış programlarda sitede çizgi (—) görünür; eksik değeri tahminle doldurmuyoruz."]],
        kaynak: `${BELGE.eokul}`,
      },
    ],
    ilgili: [["Güncel tabanlarla liseleri ara", "/"], ["İllere göre taban puanları", "/il/"], ["LGS tercihi nasıl yapılır?", "/rehber/lgs-tercih-nasil-yapilir/"]],
  },
  {
    slug: "pansiyonlu-okul-nasil-bulunur",
    baslik: "Pansiyonlu okul nasıl bulunur?",
    title: "Pansiyonlu lise nasıl bulunur? LGS 2026 – Lise Yolu",
    description: "Pansiyonlu okullar ayrı ekrandan tercih edilir: en fazla 5 okul, yerel tercihten sonra. MEB Rota Maarif'te pansiyonlu okul arama ve yatılılık başvurusu.",
    ozet: "Pansiyonlu okullar ayrı bir tercih ekranından seçilir; MEB'in Rota Maarif aramasında pansiyon filtresi var.",
    bolumler: [
      {
        baslik: "Pansiyonlu okul tercihi",
        metin: [["Pansiyonlu okullar ayrı bir ekrandan tercih edilir: en fazla 5 okul. Bu ekran, yerel yerleştirme tercihi yapıldıktan sonra açılır; yerel tercih yapılmazsa açılmaz."]],
        kaynak: `${BELGE.kocaeli}, s. 4 ve s. 16`,
      },
      {
        baslik: "Pansiyonlu okulları nerede ararım?",
        metin: [["MEB'in Rota Maarif LGS okul arama ekranında il, ilçe ve okul türünün yanında “pansiyonlu okullar” ve “erkek/kız öğrenci pansiyonu” özellikleri seçilebilir. Rota Maarif'teki okul sonuçları 2025 LGS verilerindendir; orada hazırladığın örnek liste de resmî tercih değildir."]],
        kaynak: `${BELGE.kocaeli}, s. 2 ve s. 5 (rotamaarif.meb.gov.tr/Home/Lgs)`,
      },
      {
        baslik: "Yatılılık başvurusu",
        metin: [["2026'da yatılılık başvuruları 31 Ağustos-3 Eylül tarihlerinde okul ve kurumlarca e-Pansiyon üzerinden alındı; yatılılık yerleştirme sonuçları 4 Eylül'de ilan edildi."]],
        kaynak: `${BELGE.yerlestirme}, Şekil 1`,
      },
      {
        baslik: "Bu sitede pansiyon bilgisi neden yok?",
        metin: [["Okul verisini aldığımız e-Okul taban puan sayfasında pansiyon bilgisi bulunmuyor; tahminle doldurmak yerine boş bırakıyoruz. Pansiyonlu okulu Rota Maarif'ten bulup taban puanına ve yaklaşık dilimine ", ["lise aramadan", "/"], " bakabilirsin."]],
        kaynak: `${BELGE.eokul}`,
      },
    ],
    ilgili: [["Liseleri ara", "/"], ["LGS tercihi nasıl yapılır?", "/rehber/lgs-tercih-nasil-yapilir/"], ["Sık sorulan sorular", "/sss/"]],
  },
  {
    slug: "lise-turleri",
    baslik: "Lise türleri: Fen, Sosyal Bilimler, Anadolu, İmam Hatip, Mesleki",
    title: "Lise türleri ve farkları, sayılarla – Lise Yolu",
    description: "LGS ile öğrenci alan beş lise türü: kaç okul, hazırlık sınıfı, yabancı dil, yaklaşık dilim aralığı. Sosyal bilimler ve Anadolu lisesi farkı, kaynaklı.",
    ozet: "LGS puanıyla öğrenci alan okullar beş türdür. Her türün kaç okulda, hangi dilde ve hangi dilim aralığında öğrenci aldığını e-Okul verisinden çıkardık.",
    bolumler: [
      {
        baslik: "Hangi okullar LGS puanıyla öğrenci alır?",
        metin: [["Fen liseleri, sosyal bilimler liseleri, proje okulları ve Anadolu Teknik Programı uygulayan mesleki ve teknik Anadolu liseleri merkezî sınav puanıyla öğrenci alır. Proje okulu olmayan Anadolu, Anadolu İmam Hatip ve mesleki liseler ise yerel yerleştirmeyle, adrese göre öğrenci alır; onlar bu sitede yer almaz."],
          ["Yerel yerleştirmenin nasıl işlediğini ", ["yerel yerleştirme rehberinde", "/rehber/yerel-yerlestirme-nasil-yapilir/"], " anlattık."]],
        kaynak: `${BELGE.altinordu}, s. 11 ve s. 15; ${BELGE.kilavuz}, s. 3`,
      },
      {
        baslik: "Türler sayılarla",
        metin: [[`Aşağıdaki sayılar, e-Okul'da ${tarihYaz(VERI.okundu)} tarihinde okunan ${sayiYaz(VERI.programlar.length)} programdan hesaplandı. Dilimler tabandan yaklaşıktır; tabanlar nakillerle değişir.`]],
        liste: TUR_SIRASI.map(turSatiri),
        kaynak: `${BELGE.eokul}; dilimler sitenin 2026 puan–yüzdelik eğrisiyle`,
      },
      {
        baslik: "Sosyal bilimler lisesi ile Anadolu lisesi arasındaki fark",
        metin: [
          ["Elimizdeki resmî belgelerde (MEB kılavuzu, sınav ve yerleştirme raporları, il ve ilçe tercih rehberleri) bu iki türün amacını ya da ders programını karşılaştıran bir açıklama yok. Bu yüzden ders farkı yazmıyoruz; tahmin de yürütmüyoruz."],
          [`Veride görünen farklar: Sosyal bilimler liseleri ${sayiYaz(SOS.okul)} okul, Anadolu liseleri ${sayiYaz(ANA.okul)} okul. Hazırlık sınıfı sosyal bilimler liselerinde ${sayiYaz(SOS.n)} programın ${sayiYaz(SOS.hazirlik)} tanesinde, Anadolu liselerinde ${sayiYaz(ANA.n)} programın ${sayiYaz(ANA.hazirlik)} tanesinde var. Anadolu liselerinin dilim aralığı çok daha geniş: Türkiye'nin en yüksek tabanlı okullarından da, tabanı düşük okullardan da var.`],
          ["Ders programını, okulun ortamını ve hangi alanlara yönelttiğini öğrenmek için okulun tanıtım gününe katılabilir ya da okulu arayabilirsin. Kendi diliminle iki türü yan yana görmek için ", ["lise aramada", "/"], " okul türü süzgecini kullan."],
        ],
        kaynak: `Belgeler: ${BELGE.kilavuz}; ${BELGE.sinavRaporu}; ${BELGE.yerlestirme}; ${BELGE.kocaeli}; ${BELGE.altinordu}. Sayılar: ${BELGE.eokul}`,
      },
      {
        baslik: "Yetenek sınavıyla öğrenci alan okullar",
        metin: [["Güzel sanatlar liseleri, spor liseleri ile musiki, hafızlık, geleneksel ve çağdaş görsel sanatlar ve spor programı ya da projesi uygulayan Anadolu imam hatip liseleri yetenek sınavı puanına göre öğrenci alır. Başvuru süreci, kontenjanlar ve sınav takvimi her yıl Bakanlığın yayımladığı kılavuzda yer alır; başvurular e-Okul üzerinden zamanında yapılmalıdır."],
          ["Yetenek sınavında 50 ve üzeri puan alan aday başarılı sayılır. Yerleştirme puanı, yetenek sınavı puanının %70'i ile okul başarı puanının (OBP) %30'u toplanarak 100 üzerinden hesaplanır. Bu okulların başvuru, sınav, yerleştirme ve kayıt süreci, merkezî tercih ve yerleştirme başlamadan önce tamamlanır. Bu okullardan birine kesin kaydı yapılan öğrenci diğer okul türlerini tercih edemez; ancak kaydını iptal ettirirse diğer okul türleri için tercih yapabilir."]],
        kaynak: `${BELGE.altinordu}, s. 11`,
      },
      {
        baslik: "Bu sitede yetenek sınavlı okullar",
        metin: [["Güzel sanatlar ve spor liseleri e-Okul'un taban puan listesinde yer almadığı için bu sitede yok. Anadolu imam hatip liselerinin hafızlık, görsel sanatlar ve spor programları ise e-Okul listesinde olduğu için sitede görünür: görsel sanatlar ve spor programlarının hiçbirinde e-Okul'da taban puan yok; hafızlık programlarının bir kısmında var. 2026 takviminde yetenek sınavıyla öğrenci alan okulların işlemleri ve kayıtları 13-24 Temmuz arasında tamamlandı (Kocaeli İl MEM rehberinde 13-27 Temmuz). Kendi yılının tarihleri için o yılın kılavuzuna ve okulların duyurularına bak."]],
        kaynak: `${BELGE.eokul}; ${BELGE.kilavuz}, tercih ve yerleştirme takvimi, s. 19; ${BELGE.kocaeli}, s. 3`,
      },
    ],
    ilgili: [["Liseleri türe göre ara", "/"], ["Okul türlerine göre taban puanları", "/tur/"], ["LGS tercihi nasıl yapılır?", "/rehber/lgs-tercih-nasil-yapilir/"], ["Yüzdelik dilim nedir?", "/rehber/yuzdelik-dilim-nedir/"]],
  },
  {
    slug: "lgs-sinav-gunu-sonuc-itiraz",
    baslik: "LGS başvurusu, sınav günü, sonuç ve itiraz",
    title: "LGS sınav günü kuralları, sonuç ve itiraz – Lise Yolu",
    description: "LGS başvurusu, sınav giriş belgesi, sınava ne götürülür, geç kalınırsa ne olur, soru kitapçığı, sonuç ve itiraz. MEB 2026 kılavuzuna göre.",
    ozet: "Başvurudan itiraza kadar velilerin en çok sorduğu kurallar, MEB'in 2026 kılavuzundan, her bölüm sayfa numarasıyla.",
    bolumler: [
      {
        baslik: "Başvuru nasıl yapılır?",
        metin: [["Sınava başvuru isteğe bağlıdır; 2026'da başvurular 23 Mart-10 Nisan arasında alındı. Resmî ve özel ortaokul öğrencilerinin başvurusunu veli e-Okul'dan yapar, sonra okul müdürlüğüne giderek başvuruyu onaylatır ve onay belgesinin çıktısını alır; okul müdürlüğünün onay için son günü 2026'da 13 Nisan'dı. Açık Öğretim Ortaokulu öğrencilerinin başvurusunu halk eğitimi merkezleri, yurt dışında e-Okul'a kayıtlı olmayan okulların öğrencilerininkini büyükelçilik ve başkonsolosluklar alır. Elektronik ortamdaki öğrenci bilgilerinde eksiklik, çelişki veya hata varsa ya da okul müdürlüğü başvuruyu onaylamamışsa başvuru geçersiz sayılır. İki oturum arasındaki beslenme paketi yalnızca başvuruda velisi talep eden öğrencilere verilir."]],
        kaynak: `${BELGE.kilavuz}, md. 1, s. 3; md. 3.2-3.4, s. 4; md. 4 ve md. 5.4, s. 5`,
      },
      {
        baslik: "Sınav giriş belgesi ve sınav yeri",
        metin: [["Sınav binası, salon ve sıra numarası 2026'da 3 Haziran'da elektronik ortamda ilan edildi. Fotoğraflı sınav giriş belgesini okul müdürlüğü alır, mühürleyip onaylayarak öğrenciye teslim eder; belgeyi kaybeden öğrenciye yenisini yine okul müdürlüğü onaylayarak verir. Öğrenci, belgede yazan binada, salonda ve sırada sınava girer. Yurt dışında e-Okul'a kayıtlı olmayan okulların öğrencileri belgeyi sınava girecekleri il veya ilçe millî eğitim müdürlüğünden alıp onaylatır."]],
        kaynak: `${BELGE.kilavuz}, md. 5.6, s. 5; md. 7.1-7.3 ve 7.6, s. 6`,
      },
      {
        baslik: "Başka bir ilde sınava girmek gerekirse",
        metin: [["Nakil, zorunlu ikamet değişikliği, mevsimlik işçilik, yurt dışından gelme veya tayin gibi mücbir sebeplerle başka bir ilde bulunan öğrencinin velisi, durumu anlatan dilekçe ve belgelerle sınava girmek istediği il veya ilçe millî eğitim müdürlüğüne başvurur (2026'da son gün 8 Haziran). Dilekçeyi Bölge Sınav Yürütme Komisyonu değerlendirir; başvurusu uygun görülen öğrenci o ilde sınava alınır."]],
        kaynak: `${BELGE.kilavuz}, md. 7.4, s. 6`,
      },
      {
        baslik: "Sınav günü: saat ve yanına alacakların",
        metin: [["2026 sınavı 13 Haziran Cumartesi yapıldı: birinci oturum 09.30'da, ikinci oturum 11.30'da başladı. Öğrenci en geç 09.00'da sınav binasında olmalıdır. Yanında şunlar bulunmalıdır:"]],
        liste: [["Fotoğraflı, onaylı sınav giriş belgesi"], ["Geçerlilik süresi dolmamış kimlik belgesi: nüfus cüzdanı, T.C. kimlik kartı ya da pasaport; KKTC vatandaşları için KKTC kimlik kartı, yabancı uyruklu öğrenciler için vizesi geçerli pasaport, mavi kart sahipleri için mavi kart (nüfus müdürlüğünün verdiği fotoğraflı, barkodlu-karekodlu geçici kimlik belgesi de kabul edilir)"], ["En az iki koyu siyah, yumuşak kurşun kalem, kalemtıraş ve leke bırakmayan yumuşak silgi"]],
        kaynak: `${BELGE.kilavuz}, md. 10(a) ve 10(d), s. 10`,
      },
      {
        baslik: "Kimlik veya giriş belgesi unutulursa",
        metin: [["Geçerli kimlik belgesi ve fotoğraflı, onaylı sınav giriş belgesi yanında olmayan öğrenci sınava alınmaz."]],
        kaynak: `${BELGE.kilavuz}, md. 10(d), s. 10`,
      },
      {
        baslik: "Sınava neler götürülemez?",
        metin: [["Kılavuzun yasak listesi uzundur; başlıcaları: çanta, cüzdan, kalemlik, cep telefonu, her türlü saat, anahtarlık, kulaklık, kolye, küpe, bilezik, yüzük, broş gibi takılar, banka ve kredi kartları, her türlü elektronik ve mekanik cihaz, her türlü plastik, metal ve cam eşya, cetvel, pergel, açıölçer, müsvedde kâğıt, kitap, defter, ders notu, yiyecek ve içecek. Bunlar sınav binasına alınmaz. Bunlardan biri sınav sırasında öğrencinin yanında bulunursa sınavı tutanakla geçersiz sayılır. Şunlar ise yanında olabilir: doktor raporuyla belirlenen cihazlar ve ilaçlar, anahtarlıksız basit anahtar, ulaşım kartı, kâğıt para, alyans, bandajı çıkarılmış şeffaf pet şişede su, şeffaf numaralı gözlük ve basit pirsing. Tip 1 diyabet hastası öğrenciler kutu meyve suyu ya da paketli karbonhidratlı yiyecek ve kan şekeri ölçüm cihazı bulundurabilir."]],
        kaynak: `${BELGE.kilavuz}, md. 10(e), s. 10-11; md. 8.7(b), s. 9`,
      },
      {
        baslik: "Geç kalırsa ya da bir oturumu kaçırırsa",
        metin: [["Sınavın ilk 15 dakikası içinde binaya gelen ve bina sınav komisyonunca uygun görülen öğrenci sınava alınır ama ek süre verilmez; 15 dakikadan sonra gelen öğrenci sınava alınmaz. Sınavın ilk 30 ve son 15 dakikasında salondan çıkılamaz. Oturumlardan herhangi birine katılmayan ya da bir oturumda sınavı iptal edilen öğrenci için puan hesaplanmaz."]],
        kaynak: `${BELGE.kilavuz}, md. 10(f), s. 11; md. 11(ı), s. 13`,
      },
      {
        baslik: "Cevap kâğıdında dikkat edilecekler",
        metin: [["Soru kitapçığının A, B, C ve D türleri vardır; öğrenci kullandığı türü cevap kâğıdında işaretler. Bir soruda birden fazla seçenek işaretlenirse ya da eski cevap tamamen silinmeden yeni işaretleme yapılırsa o soru yanlış sayılır. Örneğe uygun yapılmadığı için okunamayan işaretleme boş sayılır. Cevap kâğıdına işaretlenmeyen cevaplar değerlendirmeye alınmaz."]],
        kaynak: `${BELGE.kilavuz}, md. 10(l), 10(n), 10(o) ve 10(ö), s. 11-12`,
      },
      {
        baslik: "Soru kitapçığı geri alınabilir mi?",
        metin: [["Talep edilirse soru kitapçığı sınavdan 1 gün sonra veliye ya da öğrenciye verilebilir. 1 hafta içinde talep edilmeyen kitapçıklar millî eğitim müdürlüklerince toplanır."]],
        kaynak: `${BELGE.kilavuz}, md. 10(s), s. 12`,
      },
      {
        baslik: "Sınav hangi durumlarda geçersiz sayılır?",
        metin: [["Kılavuzda sayılan durumlardan bazıları:"]],
        liste: [["Kopya çekmek ya da kopya vermek"], ["Geçerli kimlik belgesini ve fotoğraflı, onaylı sınav giriş belgesini gösterememek"], ["Öğrencinin yerine başkasının sınava girmesi ya da başka öğrencinin sınav evrakını kullanmak"], ["Sınav kurallarına aykırı davranmak, diğer öğrencilerin dikkatini dağıtmak ve uyarılara uymamak"], ["Gereksiz karalamalar yüzünden cevap kâğıdının optik okuyucuda okunamaması"], ["Soru kitapçığını ya da cevap kâğıdını yırtmak, teslim etmemek"]],
        kaynak: `${BELGE.kilavuz}, md. 13, s. 16-17; md. 10(p), s. 12`,
      },
      {
        baslik: "Sonuçlar nerede açıklanır?",
        metin: [["2026 sonuçları 10 Temmuz'da meb.gov.tr adresinde ilan edildi. Sonuç belgesi öğrencilere posta ile gönderilmez."]],
        kaynak: `${BELGE.kilavuz}, md. 12, s. 16`,
      },
      {
        baslik: "Sorulara, cevap anahtarına ve sonuca itiraz",
        metin: [["İtiraz, sorular, cevap anahtarları ve sonuçlar meb.gov.tr'de yayımlandıktan sonra en geç 5 takvim günü içinde ÖDSGM'nin sitesindeki (odsgm.meb.gov.tr) e-İtiraz bölümünden elektronik olarak yapılır. İtirazın incelenmesi için 2026'da KDV dâhil 75 TL ücret yatırılması gerekiyordu (Ziraat Bankası, Vakıfbank ya da Halkbank aracılığıyla veya odeme.meb.gov.tr adresinden kredi kartıyla). Faksla ve e-postayla yapılan itirazlar dikkate alınmaz. Süresi geçtikten sonra yapılan itirazlar dikkate alınmaz. İtiraz, dava açma süresini de durdurmaz: 10 günlük dava açma süresi, sorular ve cevap anahtarları için meb.gov.tr'de, sonuçlar için e-Okul'da ya da meb.gov.tr'de yayımlandıkları günden başlar."]],
        kaynak: `${BELGE.kilavuz}, md. 14, s. 17`,
      },
      {
        baslik: "Özel eğitim ihtiyacı olan öğrenciler",
        metin: [["Okul müdürlüğü, sınav tedbir hizmeti alması gereken öğrencinin velisiyle görüşerek uygun hizmeti belirler ve bildirim formuyla rehberlik ve araştırma merkezine (RAM) gönderir; okul bu işlemleri 2026'da 10 Nisan'a kadar tamamlamalıydı. Açık Öğretim Ortaokulu öğrencileri aynı tarihe kadar Açık Öğretim Ortaokulu Müdürlüğüne başvurur. Hizmetler arasında 20 dakika ek süre, tek kişilik salon, okuyucu ve kodlayıcı ve 18 punto büyüklüğünde soru kitapçığı vardır; hangisinin uygulanacağı yetersizlik türüne göre değişir ve ek süre her oturuma ayrı ayrı uygulanır. Yabancı dil testinden muafiyet yalnızca işitme yetersizliği, zihinsel yetersizlik ya da otizm spektrum bozukluğu olan öğrenciler içindir. Verilecek hizmet sınav giriş belgesinde yazar."]],
        kaynak: `${BELGE.kilavuz}, md. 5.7, 5.10 ve 5.12, s. 5; md. 7.7 ve md. 8, s. 6-7; md. 8.2-8.6, s. 8; EK-2/2, s. 22`,
      },
    ],
    ilgili: [["LGS puanı nasıl hesaplanır?", "/rehber/lgs-puani-nasil-hesaplanir/"], ["LGS tercihi nasıl yapılır?", "/rehber/lgs-tercih-nasil-yapilir/"], ["Netlerinden puanını hesapla", "/hesapla/"]],
  },
];

export const rehberYolu = (s: RehberSayfasi) => `/rehber/${s.slug}/`;
export const REHBER_SAYFALARI = ["/rehber/", ...REHBER.map(rehberYolu)];
