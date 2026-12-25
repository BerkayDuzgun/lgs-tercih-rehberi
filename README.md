# Lise Yolu

Lise tercihine hazırlanan 8. sınıf öğrencileri ve aileleri için mobil öncelikli, statik bir web uygulaması. LGS puanını ve yüzdelik dilimini yaklaşık olarak hesaplar, sınavla öğrenci alan liseleri MEB e-Okul verisiyle listeler ve 10 okulluk bir tercih taslağı hazırlamaya yardım eder. Sunucu, veritabanı veya ücretli API gerektirmez.

> MEB ile resmî bir bağı yoktur. Kesin bilgi e-Okul ve MEB duyurularındadır.

## Özellikler

- **Lise arama** (`/`): yüzdelik dilim girişi (netlerden veya puandan hesaplama penceresiyle), il + çoklu ilçe, okul türü, yabancı dil, hazırlık süzgeçleri; taban (emsal) puan, yaklaşık okul dilimi, güncel boş kontenjan. Süzgeçler adres çubuğuna yazılır (`/?dilim=3,5&il=Konya&ilce=Selçuklu,Meram`); `/` tuşu aramayı odaklar, `Esc` pencereyi kapatır. Eski `/okullar/` bağlantıları ana sayfaya yönlenir.
- **Yön göstergesi**: okulun tabanına karşılık gelen yaklaşık dilim adayınkiyle kıyaslanır, “Çok zor / İddialı / Hedef / Güçlü ihtimal” diye ayrılır. Sınırlar yalnızca `src/lib/yon.ts` içindedir (`YON_SINIRLARI`). Tahmin değil, e-Okul'daki güncel tabana (emsal puan) göre yön göstergesidir. Etiket her yerde metin olarak yazılır; renk (`--color-yon-*`) yalnızca eşlik eder.
  - Ölçüt: oran = okulun yaklaşık dilimi / adayın dilimi. Çok zor < 0,5 ≤ İddialı < 0,7 ≤ Hedef < 1,3 ≤ Güçlü ihtimal.
  - **“Çok zor” kademesi (Yenileme 14) sitenin yorumudur**, MEB'in bir sınıflandırması değildir. Gerekçe: okulun dilimi adayınkinin yarısından küçükse okul, adayın bulunduğu yerin iki katı seçici bir dilimden öğrenci almıştır. 0,5 eşiği İddialı sınırının bir adım ötesidir (0,7 × 0,7 ≈ 0,49). 2026 dağılımında (`public/data/yuzdelik-2026.json`) bu sınır şu puan farklarına karşılık gelir: aday %1 (≈482 puan) → taban ≈ +10; %3 (≈450) → ≈ +22; %5 (≈433) → ≈ +23; %10 (≈400) → ≈ +33; %20 (≈353) → ≈ +48 puan. Eğrinin üst bölümdeki ölçülmüş hata payı ±0,49 dilimdir; aday %2,5 ve üstündeyken bu pay eklense bile Çok zor okulun dilimi İddialı sınırının ötesinde kalır.
  - Örnek: Tofaş Fen Lisesi (taban 487,20 → ≈ %0,75 dilim) 450 ve 470 puanlı aday için Çok zor, 475–480 için İddialı, 485 ve üstü için Hedef'tir (`tests/yon.test.ts`).
  - 2026-12-23 verisinde tabanı olan 1.759 programın dağılımı: aday %3 için 46 Çok zor / 49 İddialı / 140 Hedef / 1.524 Güçlü ihtimal; aday %10 için 302 / 141 / 389 / 927.
  - Tercih listesi: tabanı olan okulların yarısından fazlası Çok zor ise “Listenin çoğu Çok zor” uyarısı çıkar (`cokZorCogu`).
- **Tercih taslağı** (`/tercihlerim/`): merkezî yerleştirme için en fazla 10 okul; sıralama, risk ve çeşitlilik uyarıları, yazdırma (yalnızca logo, tarih, dilim ve numaralı tablo), WhatsApp, kopyalama
- **Karşılaştırma** (`/karsilastir/`): en fazla 3 okulu yan yana görme
- **İl ve ilçe sayfaları** (`/il/`, `/il/ankara/`, `/il/ankara/cankaya/`): 81 il ve yeterince programı olan ilçeler için e-Okul'daki güncel taban, yaklaşık dilim ve boş yer tabloları. HTML'de hazır gelir, arama motorları okuyabilir
- **Okul sayfaları** (`/okul/<okul-adi>-<ilce>/`): kurum koduna göre her okul için ayrı sayfa; programların güncel tabanı, yaklaşık dilimi, güncel boş yeri, tür, hazırlık ve dil bilgisi, aynı ilçede tabanı yakın ve ilde benzer okullar. Adres yalnız okul adı, ilçe (merkezde il) ve gerekirse kurum koduyla kurulur (`src/lib/okulSlug.ts`); taban değişse de adres değişmez, okul adı değişirse değişir.
- **Rehber** (`/rehber/`): tercih nasıl yapılır, puan nasıl hesaplanır, yüzdelik dilim, nakil/boş kontenjan/emsal puan, pansiyonlu okul. Metinler `src/lib/rehber.ts` içinde; her bölüm `data/raw` altındaki resmî belgeye sayfa ya da maddeyle bağlıdır. Yeni yılda o yılın belgeleriyle gözden geçirilmeli.
- **Takvim** (`/takvim/`): yeni yılın LGS tarihleri yalnız MEB'in resmî belgesinden, tek veri dosyası `src/veri/takvim.json`. Açıklanmamış adım `null` kalır (“MEB henüz açıklamadı”). “Sıradaki adım” kartı tarayıcıda Türkiye saatine göre hesaplanır; statik HTML'de bütün liste görünür. JSON-LD `Event` yalnız ad, tarih ve düzenleyen (MEB) taşır. Yeni kılavuz gelince adımların `tarih` alanı doldurulur ve `tests/takvim.test.ts` yeni belgeye göre genişletilir.
- **Çevrimdışı ve ana ekran uygulaması**: site telefona eklenebilir; arama, hesap ve kayıtlı liste bağlantı olmadan açılır
- Sık sorulan sorular (FAQPage yapısal verisi), site haritası, robots.txt, web uygulaması bildirimi
- Liste ve ayarlar yalnızca tarayıcıda, `lgs:` önekli `localStorage` anahtarlarında tutulur; sunucuya gönderilmez
- İsteğe bağlı Google AdSense ve çerez onayı (ayrıntı aşağıda “Reklam alanları”)

## Görünüm

Marka: **Lise Yolu**. Amblem `src/components/BrandLogo.tsx` içinde elle yazılmış iki eğik biçimdir (çam ve terracotta); aralarındaki boşluk yukarı açılan bir yol çizer. Palet: fildişi `#FBF9F4`, beyaz yüzey, çam `#1B5E4B`, terracotta `#C85A32`, kum çizgi `#E7E2D8`. Yazı: DM Sans + IBM Plex Mono. Ortak sınıflar `src/app/globals.css`, sayı/tarih biçimleri `src/lib/bicim.ts` içindedir.

## Yerel kurulum

Node.js 20.9 veya üstü gerekir.

```bash
npm install
npm run dev            # geliştirme sunucusu: http://localhost:3000
npm run typecheck      # tsc --noEmit
npm test               # tests/*.test.ts (hesap, takvim: ham MEB PDF ile karşılaştırma, jsonld: out/ içindeki bütün JSON-LD; önce npm run build)
node tests/e2e/baslik.mjs  # başlık/menü/alt bilgi: 320–1280 px, iki tema; tek satır, ≥44 px, logo kesilmez, taşma yok (önce build; Edge + playwright-core, PLAYWRIGHT_MODULLER)
node tests/e2e/yazdir.mjs  # tercih listesi: kâğıtta menü/reklam/düğme yok, site adı, tarih, kaynak, "kesin değil"; A4; paylaşım bağlantısı kendi listeyi sormadan değiştirmez
node tests/e2e/klavye.mjs  # yalnız klavyeyle: ara → süz → ayrıntı → listeye ekle → sırala → yazdır; odak halkası, odak tuzağı yok, aria-live sonuç sayısı (önce build)
node tests/e2e/jssiz.mjs   # JavaScript kapalı: her sayfa türünde başlık, tablo/liste, "Kaynak belge" notu; araçlarda "JavaScript gerektirir" notu; "yükleniyor" kalmaz
npm run build          # statik çıktı: out/ (ardından scripts/postbuild.mjs)
npm start              # out/ klasörünü yerelde sunar (serve@14)
```

## Veriyi güncelleme

Python 3 gerekir (Windows'ta `py -3`). Bağımlılıklar:

```bash
py -3 -m pip install -r scripts/requirements.txt
```

| Komut | Ne yapar |
|---|---|
| `npm run update-data` | `scripts/update-data.mjs` sırayla `fetch_data.py` → `parse_and_build.py` → `validate_data.py` çalıştırır; bir adım başarısız olursa durur |
| `npm run validate-data` | Yalnızca `validate_data.py` çalıştırır |
| `py -3 -B scripts/validate_data.py --eksik-kabul` | Okuma bitmeden yapılan ara denetim: tamamlanma ve okul sayısı eşiğini atlar |

Akış:

1. **`scripts/fetch_data.py`** MEB e-Okul “Ortaöğretim Kurumları Taban Puan Bilgileri” sayfasını okur: dört tercih türü (fen/sosyal, Anadolu, imam hatip, mesleki) × 81 il × sınavlı okullar. Saniyede en fazla 1 istek gönderir. Her okul `data/raw/eokul_okullar.jsonl` dosyasına bir satır olarak eklenir. Yarıda kalırsa yeniden çalıştırıldığında kaldığı yerden sürer. CAPTCHA, engel sayfası veya beklenmeyen yanıt görürse `DURDU` yazıp çıkar; engeli aşmaya çalışmaz. Tüm okullar bitince `data/raw/eokul_tamam.json` oluşur. Baştan okumak için `--force`.
2. **`scripts/parse_and_build.py`** JSONL dosyasını `public/data/okullar.json` dosyasına dönüştürür (`{ kaynak, okundu, tamam, programlar }`). `tamam`, `eokul_tamam.json` var mı diye belirlenir. Yüzdelik burada hesaplanmaz.
3. **`scripts/validate_data.py`** `okullar.json` ve `yuzdelik-2026.json` dosyalarını denetler (alanlar, kurum kodları, puan ve kontenjan aralıkları, okul türleri, il sayısı, Türkçe karakterler, eğrinin tekdüzeliği, dosya boyutu). Hata varsa 1 ile çıkar.

**Önemli:** e-Okul okuması bitene kadar `npm run validate-data` bilerek **KALDI** sonucunu verir, çünkü `tamam: false` olur ve okul sayısı eşiği karşılanmaz. Bu sürede ara denetim için `--eksik-kabul` kullanın. Arayüz, `tamam: false` iken verinin eksik olduğunu kullanıcıya gösterir.

`public/data/yuzdelik-2026.json` (puan → yüzdelik eğrisi) betiklerle üretilmez. Kaynak belgelerden derlenmiştir ve kaynağı dosyanın `kaynak` alanında yazar. Ayrıntılar: [DATA_SOURCES.md](DATA_SOURCES.md).

## Yeni yıl verisi geldiğinde

Örnek: LGS 2027. Kural: uydurma veri yok. Yeni yılın resmî belgesi gelmeden ilgili adım yapılmaz; e-Okul okuması yalnız koordinatör oturumunda yapılır.

Yıllar tek yerde, `src/lib/yil.ts` içindedir:

| Sabit | Ne | Nerede görünür |
|---|---|---|
| `VERI_YILI` | e-Okul tabanlarının yerleştirme yılı | Sayfa başlıkları ("… taban puanları 2026"), il sayfasındaki Dataset `temporalCoverage` |
| `EGRI_YILI` | puan → yüzdelik eğrisinin yılı; eğri dosyasının `yil` alanından okunur | "2026 dağılımıyla" geçen bütün metinler |
| `KAYNAK_YILI` | genel metinlerde adı geçen MEB belgelerinin yılı | Hakkında, kullanım koşulları, hesaplama bandı, tercih listesi notu, SSS girişi |

Adımlar:

1. **Ham dosyalar** (`data/raw/`): belgeleri yıl önekiyle koy, eskileri silme. Örnekler: `lgs2027_basvuru_kilavuzu.pdf`, `lgs2027_meb_merkezi_sinav_raporu.pdf`, `lgs2027_meb_yerlestirme_raporu.pdf`. e-Okul okuması (`eokul_okullar.jsonl`, `eokul_tamam.json`) yıl öneki taşımaz; yeni yerleştirme dönemi açılınca koordinatör `fetch_data.py --force` ile baştan okur. `parse_and_build.py` okuma tarihini (`okundu`) dosyanın değişiklik tarihinden alır: dosyayı kopyalarken tarihi koru (`cp -p`). Denemek için `--raw`, `--done`, `--out` ile geçici bir yola yazdırılabilir.
2. **Okul verisi:** `npm run update-data`, ardından `npm run validate-data` (koordinatör).
3. **Yüzdelik eğrisi:** yeni yılın resmî puan–yüzdelik tablosundan `public/data/yuzdelik-2027.json` hazırlanır (`yil`, `kaynak`, `noktalar`), sonra `scripts/yuzdelik_hata.py` ile `hata` alanı yazılır. Dosya adı yalnız iki yerde geçer: `src/lib/hesap.ts` ve `src/lib/yil.ts` içe aktarmaları (ayrıca betiklerde: `yuzdelik_hata.py`, `validate_data.py`).
4. **Yıl sabitleri:** `src/lib/yil.ts` içinde `VERI_YILI` ve `KAYNAK_YILI`. `EGRI_YILI` eğri dosyasından gelir.
5. **Alıntılar (elle):** `src/lib/rehber.ts` bölümleri, `/sss/` yanıtları ve `src/lib/hesap.ts` `KAYNAK` / `DERSLER` (madde güçlüğü, güvenirlik) yeni belgelerle sayfa numarasına kadar yeniden doğrulanır. Bunlar bilerek sabite bağlanmadı: "2026 takviminde tercihler 13-24 Temmuz'da" gibi cümleler yalnız yıl değiştirilerek doğru kalmaz. `TERCIH_SINIRI` (`src/lib/store.ts`) yeni yerleştirme raporuna göre denetlenir.
6. **Yerleştirme raporu** (`public/data/yerlesim.json`, koordinatör):
   - Komut: `py -3 scripts/rapor_build.py --yil 2027 --url <MEB PDF adresi> --ay 'Ağustos 2027'`.
   - PDF varsayılan olarak `data/raw/lgs<yil>_meb_yerlestirme_raporu.pdf` yolundan okunur; başka bir yol `--pdf` ile verilir.
   - Rapordaki yıllar `--yil` ile uyuşmazsa ya da sayfa düzeni değiştiyse betik durur ve çıktı yazmaz.
   - Sayfa numaraları betikteki `SAYFALAR` sabitindedir.
   - `scripts/validate_data.py` içindeki 2026 rapor sayılarını (190.473, 43.850, %76,48, 1.193; satır 33–34 ve 86–88) yeni rapordan güncelle. `yuzdelik_hata.py` ve `validate_data.py` içindeki eğri dosya adını da değiştir.
7. **Denetim:** `npx tsc --noEmit`, `npm test`, `npm run build`.
   - `tests/yil.test.ts`, `src/` içinde sabit yazılmış yeni bir yılı ve kaynak yılıyla uyuşmayan rehber/SSS dosyasını yakalar.
   - `tests/hesap.test.ts` eğriyi ve puan hesabını sınar.
   - `tests/tur.test.ts` sayfa eşiklerini ham veriden yeniden hesaplar.
   - Değişen il/ilçe/tür sayfaları için `_redirects` gerekirse koordinatöre bildirilir.
8. Hukuki sayfalardaki "Son güncelleme" tarihi yalnız metin değişirse güncellenir.

## Ortam değişkenleri

`.env.example` dosyasını `.env.local` adıyla kopyalayın.

| Değişken | Açıklama |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Yayın adresi (`https://…`). Cloudflare Pages ve CI derlemesinde zorunludur; yoksa derleme durur. Canonical, Open Graph, site haritası ve robots.txt bundan üretilir; yayından önce mutlaka tanımlayın |
| `NEXT_PUBLIC_BASE_PATH` | Yalnızca alt klasörde yayın için (ör. `/lgs-tercih-rehberi`) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | `/iletisim/` sayfasındaki adres; boşsa “henüz tanımlanmadı” yazar |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | AdSense yayıncı kimliği (`ca-pub-…`). Boşken reklam DOM'u, çerez bandı ve reklam betiği yoktur; `ads.txt` üretilmez. Eski ad `_CLIENT_ID` arayüzde okunur ama `ads.txt` yalnız bu adla üretilir |
| `NEXT_PUBLIC_ADSENSE_SLOT_LISTE`, `_SONUC`, `_YAN`, `_ICERIK` | Yer başına reklam birimi; tanımsız olan yer genel `NEXT_PUBLIC_ADSENSE_SLOT` değerini kullanır |
| `NEXT_PUBLIC_REKLAM_ONIZLEME` | `1` iken kimlik olmadan kesikli “Reklam alanı” kutuları çizilir (yerleşimi görmek için); betik yüklenmez |

## Reklam alanları

Tek bileşen: `src/components/AdSlot.tsx` (`<AdSlot yer="liste" | "sonuc" | "yan" | "icerik" />`). Her yerin yüksekliği önceden ayrılır (düzen kaymaz), üstünde “Reklam” etiketi bulunur, baskıda gizlenir.

| Yer | Nerede | Yükseklik |
|---|---|---|
| `liste` | Ana sayfadaki kart listesinde 6. karttan sonra, sonra her 12 kartta bir, en çok 3 (tablo görünümünde yok) | mobil 250 px, masaüstü 280 px |
| `sonuc` | Okul listesinin “Daha fazla göster”inden sonra; /hesapla'da uygun okulların altında | 280 px |
| `yan` | Yalnız ≥1280 px: süzgeç panelinin altında, panelle birlikte yapışkan | 300 × 600 |
| `icerik` | /sss (iki yer) ve /hakkinda (bir yer), bölümler arasında | 280 px |

Konmayan yerler: üst bant, arama ve puan/net giriş panelleri, süzgeçler, pencereler, tercih listesi, ilk ekranın üst yarısı.

- Betik yalnız çerez bandında **Kabul et** seçildiyse ve ilk reklam yeri ekrana yaklaşınca yüklenir. **Reddet** seçilirse betik yüklenmez ve reklam yeri hiç çizilmez. Kullanıcı tercihini /cerez-politikasi/ sayfasından değiştirebilir.
- Gizlilik ve çerez politikası metinleri reklamın açık olup olmamasına göre değişir.
- **AdSense panelinde Otomatik reklamlar kapalı tutulmalı.** Özellikle sabit (anchor) ve tam ekran (vignette) reklamlar mobilde kullanımı engeller; yalnız yukarıdaki yerlerdeki reklam birimleri kullanılır.

## Arama motorları ve uygulama

- İl/ilçe sayfaları derlemede `src/lib/yerVerisi.ts` ile `okullar.json`dan üretilir. İlçe sayfası eşiği 5 program (tamamı il sayfasına sığmayan ilde 3) ve ilin en çok %70'idir; daha küçük ilçeler yalnız il tablosunda görünür, böylece aynı içerik iki sayfada tekrarlanmaz.
- İnce sayfa ölçütü: noindex sayfa yok; az veriyle sayfa üretilmez. İlçe sayfası yukarıdaki eşikle; il sayfası 81 ilin hepsinde ("<il> liseleri" aramasının tam yanıtı), 10 programdan azı olan ilde ayrıca pansiyon ve Türkiye geneli aramaya yönlendiren bölüm çıkar (`AZ_PROGRAM`, `YerSayfasi.tsx`). Okul sayfası her kurum kodu için üretilir; her birinde en az bir taban ya da boş yer değeri bulunur (2026-12-23: 1444/1444). Bu oran düşerse taban ve boş yeri olmayan okullar haritadan çıkarılıp noindex yapılmalı.
- Yapılandırılmış veri yalnız sayfada görünen bilgiyle kurulur: BreadcrumbList (görünür sayfa yoluyla aynı), HighSchool (ad, ilçe/il, MEB kurum kodu; `@id` = sayfa#okul ve `mainEntityOfPage`, `url` okulun kendi sitesi olmadığı için yok), /il/ Dataset (`temporalCoverage` = `VERI_YILI`; e-Okul verisinin lisansı belirsiz olduğu için `license` yok), ana sayfada WebSite ve Organization, SSS FAQPage (Google bu sonucu artık yalnız resmî sağlık/kamu sitelerinde gösteriyor; işaretleme zararsız).
- **Arama niyeti sayfaları** (`src/lib/turVerisi.ts`, ölçütler oradaki sabitlerle aynı; değişirse ikisini birlikte değiştirin). Ölçüt altındaki sayfa üretilmez (noindex değil) ve haritaya girmez:
  - `/tur/`: okul türleri merkezi (5 tür, sayılar ve taban aralığı).
  - `/tur/<tür>/` ("fen liseleri taban puanları"): veride programı olan her tür için açılır (5 tür). Türkiye’de tabanı en yüksek 20 program, illere göre tablo (ilin en yüksek tabanlı okulu ile), yaklaşık dilim bantlarına göre program sayısı, tamamı süzgeçli aramada (`/?tur=…`); il dağılımı tablosu.
  - `/tur/<tür>/<il>/` ("İstanbul Anadolu liseleri taban puanları"): o ilde bu türden **en az 3 okulda en az 5 program**, bunların **en az 3'ünde taban** ve tür ilin programlarının **en çok %70'i** ise ve programlarının **%80'inden fazlası kendi sayfası olan tek bir ilçede değilse** açılır (öyle olsaydı il ya da ilçe sayfası aynı listeyi verirdi). Sayfaya özgü içerik: her programın Türkiye'deki tür içi taban sırası, dilim bantları, ilçelere göre tablo. 2026-12-22 verisiyle 107 sayfa (fen 34, Anadolu 31, AİHL 26, MTAL 13, sosyal bilimler 3).
  - `/en-yuksek-taban-puanli-liseler/`: okul başına, merkezî sınavla öğrenci alan programları içindeki en yüksek güncel e-Okul tabanı (emsal puan); yüksekten düşüğe ilk 100 okul, 100. okulla eşit tabanlılar da girer, eşitler aynı sırayı alır. Tabanı oluşmamış okul girmez. Sayfada ölçüt açıkça yazılı; kalite sıralaması iddiası yok.
  - Bağlantılar: altbilgi (her sayfa), `/il/`, il sayfasındaki tür tablosu (sayfası olan tür), lise türleri rehberi. Testler: `tests/tur.test.ts`.
- Site haritasında `lastmod`: il/ilçe sayfalarında verinin okunduğu gün, diğerlerinde `src/lib/site.ts` içindeki `ICERIK_TARIHI`. Metin değişince bu tarihi güncelleyin.
- Hizmet çalışanının kaynağı `src/pwa/sw.js`. `src/app/sw.js/route.ts` her derlemede sürüm damgası ekleyip `/sw.js` olarak yazar. Sayfalar önce ağdan, veri önce önbellekten gelir; başka kökenler (reklam) hiç önbelleğe alınmaz. Yeni sürüm, açık sekmeler kapanınca devreye girer.
- `public/og-v2.png` (paylaşım görseli; ad ve amblem ortadaki 630×630 karede, WhatsApp kare kırpar), `icon-*.png`, `apple-touch-icon.png`, `ekran/*.png` ve manifest kısayol simgeleri `kisayol-*.png` (96×96; Bubblewrap simgesiz kısayolu atlar) hazır görsellerdir. Amblem ya da ekranlar değişirse yeniden üretilmelidir. Yenileme 15d (24.12.2026): amblem teal zemin üzerinde fildişi + amber (#115E59, #FBF9F4, #F59E0B); `icon-maskable-512.png` amblemi merkezden %35 yarıçapta (güvenli alan %40); `favicon.ico` 16 ve 32 px PNG girdili. Ekranlar (`ekran/arama|okul|hesapla|tercihler.png`, 1080×1920) aynı gün yeni renklerle, reklamsız derlemeden 360×640 @3x, gerçek e-Okul verisiyle (Ankara, kayıtlı dilim %5) ve durum çubuğu/tarayıcı çerçevesi olmadan çekildi; hesapla ekranındaki netler örnek girdidir.
- Google Play (TWA) için `ANDROID_PAKET` ve `ANDROID_SHA256` tanımlanırsa derleme `/.well-known/assetlinks.json` üretir. Uygulama siteyi Chrome üzerinden açar; gizlilik politikasında “Android uygulaması” bölümü vardır.

## Yayınlama

Proje `output: "export"` ile tamamen statik derlenir; `npm run build` çıktısı `out/` klasörüdür.

- **Vercel:** Depoyu içe aktarın ve ortam değişkenlerini ekleyin. Next.js otomatik algılanır.
- **Cloudflare Pages:** Derleme komutu `npm run build`, çıktı klasörü `out`.
- **GitHub Pages (proje sitesi):** `NEXT_PUBLIC_BASE_PATH=/lgs-tercih-rehberi` ve `NEXT_PUBLIC_SITE_URL=https://KULLANICI.github.io/lgs-tercih-rehberi` ile derleyip `out/` klasörünü yayınlayın.

## Lisans

Kod [MIT](LICENSE) lisanslıdır. Okul verileri MEB e-Okul'un herkese açık sayfasından derlenmiştir; kaynaklar ve sınırlar için [DATA_SOURCES.md](DATA_SOURCES.md).
