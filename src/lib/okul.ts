import type { GecmisYil } from "./gecmis";
import { SITE } from "./site";
export { gecmisi, type GecmisYil } from "./gecmis";

/** scripts/parse_and_build.py çıktısı: public/data/okullar.json */
export type OkulTuru = "fen" | "anadolu" | "sosyal" | "imam-hatip" | "mesleki" | "diger";
export interface Program {
  /** Okul kodu + sıra, ör. "750641-1"; tercih listesi bunu saklar */ id: string;
  /** MEB kurum kodu */ kod: string;
  ad: string; il: string; ilce: string;
  tur: OkulTuru; /** e-Okul'daki ham tür adı, ör. "Hazırlık Sınıfı Bulunan Anadolu Lisesi" */ turAdi: string;
  alan: string | null; dil: string | null; hazirlik: boolean;
  /** e-Okul "9.Sınıf Kontenjan" (hazırlıklıda "Hazırlık Kontenjan"): ŞU ANKİ boş kontenjan, toplam kontenjan DEĞİL */
  bosKontenjan: number | null;
  /** e-Okul "Emsal Puan-1" (hazırlıklıda "Hazırlık Puan"): nakillerle güncellenen taban; null = oluşmamış */
  taban: number | null;
  /** İsteğe bağlı: önceki yılların MEB yerleştirme tabanı ve yüzdelik dilimi. Alan yoksa arayüz hiçbir şey göstermez. */
  gecmis?: GecmisYil[] | null;
}
export interface OkulVerisi {
  kaynak: string; okundu: string; tamam: boolean; programlar: Program[];
  /** İsteğe bağlı: gecmis alanının kaynağı (ör. "MEB 2024 ve 2025 LGS yerleştirme sonuçları") */
  gecmisKaynak?: string;
}


/** zemin: nokta/şerit dolgusu, serit: kartın ince sol çizgisi (metin rengi olarak kullanmayın; kontrast için metin koyu kalır) */
export const TURLER: Record<OkulTuru, { ad: string; kisa: string; zemin: string; serit: string }> = {
  fen: { ad: "Fen Lisesi", kisa: "Fen", zemin: "bg-tur-fen", serit: "border-l-tur-fen" },
  anadolu: { ad: "Anadolu Lisesi", kisa: "Anadolu", zemin: "bg-tur-anadolu", serit: "border-l-tur-anadolu" },
  sosyal: { ad: "Sosyal Bilimler Lisesi", kisa: "Sosyal Bilimler", zemin: "bg-tur-sosyal", serit: "border-l-tur-sosyal" },
  "imam-hatip": { ad: "Anadolu İmam Hatip Lisesi", kisa: "İmam Hatip", zemin: "bg-tur-ihl", serit: "border-l-tur-ihl" },
  mesleki: { ad: "Mesleki ve Teknik Anadolu Lisesi", kisa: "Mesleki", zemin: "bg-tur-mesleki", serit: "border-l-tur-mesleki" },
  diger: { ad: "Diğer", kisa: "Diğer", zemin: "bg-tur-diger", serit: "border-l-tur-diger" },
};

/** Türkçe harf, şapka ve büyük/küçük farkını yok sayan arama anahtarı */
export const sade = (s: string) =>
  s.replace(/[İIı]/g, "i").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();

let bellek: Promise<OkulVerisi> | null = null;
export function okullar(): Promise<OkulVerisi> {
  if (!bellek) {
    bellek = fetch(`${SITE.base}/data/okullar.json`).then((r) => {
      if (!r.ok) throw new Error(`okullar.json yüklenemedi (${r.status})`);
      return r.json() as Promise<OkulVerisi>;
    });
    bellek.catch(() => { bellek = null; });
  }
  return bellek;
}

/** Biçimlendiriciler tek dosyada: src/lib/bicim.ts */
export { baslik, puanYaz, sayiYaz, yuzdeYaz } from "./bicim";
