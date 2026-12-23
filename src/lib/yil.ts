import egri from "../../public/data/yuzdelik-2026.json" with { type: "json" };

/**
 * Yıl sabitleri: yeni yıl verisi gelince güncellenecek tek yer (README, "Yeni yıl verisi geldiğinde").
 *
 * - VERI_YILI: e-Okul tabanlarının ait olduğu yerleştirme yılı. Başlıklarda "taban puanları 2026" olarak görünür.
 * - EGRI_YILI: puan → yüzdelik eğrisinin yılı. Eğri dosyasının kendi "yil" alanından okunur; dosya adı
 *   (yuzdelik-2026.json) yalnız bu dosyada ve src/lib/hesap.ts'teki içe aktarmada geçer.
 * - KAYNAK_YILI: genel metinlerde adı geçen MEB belgelerinin (kılavuz, sınav raporu, yerleştirme raporu) yılı.
 *
 * Rehber bölümleri (src/lib/rehber.ts) ve SSS yanıtlarındaki tarihler, belge ve sayfa numarasıyla verilmiş alıntılardır:
 * sabite bağlanmaz, yeni yılın belgesiyle elle yeniden doğrulanır. tests/yil.test.ts, yıl değiştiğinde bunu hatırlatır.
 */
export const VERI_YILI = 2026;
export const EGRI_YILI: number = egri.yil;
export const KAYNAK_YILI = 2026;
