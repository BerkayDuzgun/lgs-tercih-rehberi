# Veri kaynakları

Lise Yolu yalnızca resmî veya kamuya açık kaynaklardaki verileri kullanır. Tahmini ya da örnek kayıt üretilmez. Kaynakta bulunmayan değer `null` olarak saklanır ve arayüzde “—” ile gösterilir.

## 1. Okul ve program verisi: MEB e-Okul

- **Kaynak:** MEB e-Okul, “Ortaöğretim Kurumları Taban Puan Bilgileri” (`https://e-okul.meb.gov.tr/OrtaOgretim/OKL/OOK06006.aspx`), herkese açık sayfa.
- **Okuyan betik:** `scripts/fetch_data.py`. Tercih türü × il × okul seçimleriyle yalnızca “SINAVLI” okulları okur. Saniyede en fazla 1 istek gönderir, okuma yeniden başlatılabilir. Engel veya CAPTCHA görürse durur.
- **Ham çıktı:** `data/raw/eokul_okullar.jsonl` (her satır bir okul ve tablo satırları). Okuma bitince `data/raw/eokul_tamam.json` oluşur.
- **Dönüştürme:** `scripts/parse_and_build.py` → `public/data/okullar.json`. Program alanlarının anlamı:

| Alan | Anlamı |
|---|---|
| `kod`, `ad`, `il`, `ilce` | Kurum kodu, okul adı, il, ilçe |
| `tur`, `turAdi` | Sınıflandırılmış okul türü (`fen`, `anadolu`, `sosyal`, `imam-hatip`, `mesleki`) ve e-Okul'daki özgün tür adı |
| `alan`, `dil`, `hazirlik` | Alan, yabancı dil, hazırlık sınıfı olup olmadığı |
| `taban` | e-Okul'daki **emsal puan**. Nakillerle güncellenir, bu yüzden ilk yerleştirmedeki taban puandan farklı olabilir. Hazırlık sınıflı programlarda hazırlık puanı alınır. `null` = puan oluşmamış |
| `bosKontenjan` | e-Okul'daki **güncel boş kontenjan**. Toplam kontenjan değildir. Hazırlık sınıflı programlarda hazırlık kontenjanı alınır |

- **Bu kaynakta olmayanlar:** pansiyon bilgisi, toplam kontenjan, yüzdelik dilim. Pansiyon ve toplam kontenjan gösterilmez. Yüzdelik aşağıdaki eğriyle yaklaşık hesaplanır.
- **Tamlık:** `okullar.json` içindeki `tamam` alanı, okuma bitmeden `false` olur ve veri eksiktir. Bu durumda `npm run validate-data` bilerek KALDI verir; ara denetim için `py -3 -B scripts/validate_data.py --eksik-kabul`.

## 2. Yüzdelik dilim eğrisi

- **Dosya:** `public/data/yuzdelik-2026.json` (puan, yüzdelik noktaları). Betiklerle üretilmez; kaynağı dosyanın `kaynak` alanında yazar.
- **Kaynak:** Altınordu İlçe MEM LGS Planlama Defteri, s. 12 (puan–yüzdelik noktaları) ve MEB 2026 Merkezî Sınav Raporu (tam puan noktası).
- **Kullanım:** `src/lib/hesap.ts` içindeki `yuzdelik(puan)`, noktalar arasını tekdüze kübik ara değerle doldurur. Sonuç “yaklaşık” diye etiketlenir.
- **Hata payı:** dosyanın `hata` alanı (`[altPuan, ustPuan, ±dilim]`), birini dışarıda bırak yöntemiyle aynı eğriyle ölçülür (`scripts/yuzdelik_hata.py`, yöntem `hataYontemi` alanında). Arayüz sonucu “≈ %X (yaklaşık %X−h – %X+h)” biçiminde gösterir (`yuzdelikHatasi`). Aralık yalnız eğrinin resmî noktalardan sapmasıdır; yıllar arası dağılım kayması (2027) bunun dışındadır ve arayüzde ayrıca yazılır.

## 3. Yerleştirme istatistikleri (2025–2026)

- **Dosya:** `public/data/yerlesim.json`. Veri hattı (`scripts/rapor_build.py`) `data/raw/lgs2026_meb_yerlestirme_raporu.pdf` dosyasından üretir; kaynak adı ve bağlantısı dosyanın `kaynak` ve `url` alanlarındadır.
- **Kaynak:** MEB ÖDSGM, *2026 LGS Kapsamında İlk Yerleştirme Sonuç Raporu* (Ağustos 2026), https://odsgm.meb.gov.tr/meb_iys_dosyalar/2026_08/6a72dd74c263a920303943_lgs_2026_yerlestirme_raporu_kamuoyu_0508.pdf
- **İçerik:** merkezî ve yerel yerleştirmede kontenjan, tercih yapan, yerleşen ve doluluk; merkezî puanla yerleşenlerin kaçıncı tercihine yerleştiği; ilk %5 dilimdeki öğrencilerin tercih sırasına ve okul türüne göre dağılımı (Tablo 4). İki yıl (2025, 2026) yan yana verilir.
- **Kullanım:** `src/components/YerlesimGercekleri.tsx`. Panel /hesapla ve /tercihlerim sayfalarında görünür; %5 dilim bölümü yalnız adayın yaklaşık dilimi 5 veya altındaysa çıkar. Rakamlar ilk yerleştirmeye aittir, nakiller dahil değildir. Kaynak satırı panelin altında her zaman görünür.
- **Okul bazlı geçmiş yıl tabanı:** MEB bunu dosya olarak yayımlamaz. `Program.gecmis` alanı ve `GecmisTaban` bileşeni hazırdır ama veri gelmediği sürece hiçbir şey göstermez.

## 4. Puan hesabı

- `src/lib/hesap.ts` içindeki `puanHesapla`. MEB standart sapmaları yayımlamadığı için bunlar 2026 Merkezî Sınav Raporu'ndaki madde güçlüğü ve KR-20 güvenirlik değerlerinden kestirilir. Sonuç yaklaşıktır. Yöntemin ayrıntısı dosyanın başındaki yorumda.

## 5. `data/raw/` klasöründeki belgeler

| Dosya | Ne için kullanılıyor |
|---|---|
| `lgs2026_meb_merkezi_sinav_raporu.pdf` | MEB 2026 Merkezî Sınav Raporu: puan hesabındaki ders güçlüğü/güvenirlik değerleri ve yüzdelik eğrisinin tam puan noktası |
| `altinordu2026_lgs_planlama.pdf` | Altınordu İlçe MEM LGS Planlama Defteri: yüzdelik eğrisinin noktaları (s. 12); yerel tercih kuralları ve yetenek sınavıyla öğrenci alan okulların süreci (s. 11) |
| `lgs2026_meb_yerlestirme_raporu.pdf` | MEB 2026 İlk Yerleştirme Sonuç Raporu: tercih kuralları (10 merkezî tercih, 5 yerel tercih ve kısıtları, eşitlik durumunda sıralama) ve `public/data/yerlesim.json` istatistikleri (bkz. 3. bölüm). Dosya “tüm hakları MEB'e aittir” ibaresi taşıdığı için depoya eklenmez (`.gitignore`); meb.gov.tr'den indirilir. |
| `lgs2026_basvuru_kilavuzu.pdf` | 2026 başvuru kılavuzu: tercih ve nakil takvimi (tercih sayısı kuralı bu kılavuzda yer almaz); net kuralı md. 11(b), muafiyet md. 11(f), oturum düzeni md. 9 Tablo-1 ve md. 10 |
| `kocaeli2026_tercih_rehberi.pdf` | Kocaeli İl MEM 2026 LGS Tercih Rehberi: rehber sayfalarında (`src/lib/rehber.ts`) tercih ekranları, pansiyonlu okul tercihi, eşitlik sırası, nakilde yeniden tercih ve Rota Maarif bilgileri, sayfa numarasıyla; veri dosyalarına aktarılmaz |
| `lgs2027_meb_sinav_uygulama_takvimi.pdf` | MEB ÖDSGM 2027 Yılı Sınav Uygulama Takvimi (belge tarihi 28.10.2026, 2 sayfa), 12. satır: merkezî sınav (2027/MS) 13 Haziran 2027, basılı sınav. 25.12.2026'da tek istekle indirildi: <https://odsgm.meb.gov.tr/meb_iys_dosyalar/2026_10/6ae1f9bdee789687307821_2027_YILI_SINAV_UYGULAMA_TAKVIMI.pdf>. SHA-256 `479c8382a5e0789cc5521ab764874cb26202b24100d7acd4319530bd6896747c`. Tarih `src/veri/takvim.json` dosyasına yazılır; `tests/takvim.test.ts` PDF'i yeniden okuyup karşılaştırır. Belgede başvuru, sonuç ve tercih tarihleri yoktur; bunlar `null` kalır ve sitede “MEB henüz açıklamadı” yazar. |
| `eokul_okullar.jsonl`, `eokul_tamam.json` | e-Okul ham okuma çıktısı ve tamamlanma işareti (bkz. 1. bölüm) |

### Kullanılmayan veya yayımlanmayan dosyalar

- **`lgs2026_taban_puan_kitapcigi.pdf`**: “İzinsiz yayınlanamaz” ibaresi taşıdığı için hiçbir veri bu kitapçıktan alınmaz. Dosya `.gitignore` içindedir, depoya girmez.
- **`istanbul_mem_2025.json`**: Yalnızca e-Okul verisiyle karşılaştırma (çapraz kontrol) için kullanılır; sitede yayımlanmaz. Dosya `.gitignore` içindedir.

## 6. Metinlerdeki kurallar ve tarihler

Tercih kuralları ve takvim MEB'in 2026 belgelerine göre yazılmıştır (2026 takvimi: 13-24 Temmuz tercihler, 5-7 Ağustos 1. nakil, 10-12 Ağustos 2. nakil). Yeni yılda o yılın başvuru kılavuzu esas alınmalı ve metinler güncellenmelidir.

## Sorumluluk

Bu site MEB ile resmî bağı olmayan bağımsız bir rehberdir. Veriler okunduğu tarihteki durumu yansıtır. Kesin bilgi e-Okul ve MEB duyurularındadır.
