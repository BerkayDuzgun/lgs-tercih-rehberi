// Veri setlerinin altındaki kaynak notu (Yenileme 21): "Kaynak belge: …, yayım tarihi: …".
// Yayım tarihi yalnız belgenin kendisinde ya da resmî duyuru sayfasında yazıyorsa verilir; yoksa "—".
// PDF üst verisindeki oluşturma zamanı yayım tarihi sayılmaz.
import { tarihYaz } from "./bicim";

export const yayimYaz = (t: string | null | undefined) => (t ? tarihYaz(t) : "—");

/** e-Okul okul verisi: canlı sistem, yayım tarihi yok; okuma tarihi verilir */
export const okulKaynakNotu = (kaynak: string, okundu?: string | null) =>
  `Kaynak belge: ${kaynak}${okundu ? ` (son okuma ${tarihYaz(okundu)})` : ""}, yayım tarihi: —.`;
