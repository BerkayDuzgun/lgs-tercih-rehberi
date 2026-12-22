/**
 * Rehber sayfaları: yalnız data/raw altındaki resmî belgelerden doğrulanan bilgiler.
 * Her bölümün altında kaynağı (belge, sayfa/madde) yazar. Belgeler arasında fark olan konu yazılmaz ya da farkı söyler.
 * Yeni yılda o yılın belgeleriyle yeniden gözden geçirilmeli.
 */

import { sayiYaz, tarihYaz, yuzdeYaz } from "./bicim";
import { yuzdelik } from "./hesap";
import { TURLER, type OkulTuru } from "./okul";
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
        metin: [["Merkezî sınava girenler dahil bütün öğrenciler yerel yerleştirme tercihi yapmak zorundadır. Yerel yerleştirme ekranından tercih yapılmazsa merkezî sınavla öğrenci alan okulların ve pansiyonlu okulların tercih ekranı açılmaz."]],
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
          ["nakil ve boş kontenjan rehberi", "/rehber/nakil-bos-kontenjan-emsal-puan/"], ". Takvim her yıl yeniden ilan edilir; kendi yılında MEB'in o yıl yayımladığı kılavuzu esas al."]],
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
    ilgili: [["Netlerinden puanını hesapla", "/hesapla/"], ["Yüzdelik dilim nedir?", "/rehber/yuzdelik-dilim-nedir/"], ["LGS tercihi nasıl yapılır?", "/rehber/lgs-tercih-nasil-yapilir/"]],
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
          ["Yerel yerleştirmenin nasıl işlediğini ", ["tercih rehberinde", "/rehber/lgs-tercih-nasil-yapilir/#kac-tercih-hakkin-var"], " anlattık."]],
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
        metin: [["Güzel sanatlar ve spor liseleri ile bazı özel program uygulayan okullar yetenek sınavıyla öğrenci alır; bunlar da bu sitede yer almaz. Bu okullardan birine kesin kaydı yapılan öğrenci diğer okul türlerini tercih edemez."]],
        kaynak: `${BELGE.altinordu}, s. 11`,
      },
    ],
    ilgili: [["Liseleri türe göre ara", "/"], ["LGS tercihi nasıl yapılır?", "/rehber/lgs-tercih-nasil-yapilir/"], ["Yüzdelik dilim nedir?", "/rehber/yuzdelik-dilim-nedir/"]],
  },
];

export const rehberYolu = (s: RehberSayfasi) => `/rehber/${s.slug}/`;
export const REHBER_SAYFALARI = ["/rehber/", ...REHBER.map(rehberYolu)];
