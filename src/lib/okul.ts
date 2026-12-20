import { SITE } from "./site";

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
}
export interface OkulVerisi { kaynak: string; okundu: string; tamam: boolean; programlar: Program[] }

export const TURLER: Record<OkulTuru, { ad: string; kisa: string; renk: string; zemin: string }> = {
  fen: { ad: "Fen Lisesi", kisa: "Fen", renk: "text-tur-fen", zemin: "bg-tur-fen" },
  anadolu: { ad: "Anadolu Lisesi", kisa: "Anadolu", renk: "text-tur-anadolu", zemin: "bg-tur-anadolu" },
  sosyal: { ad: "Sosyal Bilimler Lisesi", kisa: "Sosyal Bilimler", renk: "text-tur-sosyal", zemin: "bg-tur-sosyal" },
  "imam-hatip": { ad: "Anadolu İmam Hatip Lisesi", kisa: "İmam Hatip", renk: "text-tur-ihl", zemin: "bg-tur-ihl" },
  mesleki: { ad: "Mesleki ve Teknik Anadolu Lisesi", kisa: "Mesleki", renk: "text-tur-mesleki", zemin: "bg-tur-mesleki" },
  diger: { ad: "Diğer", kisa: "Diğer", renk: "text-soluk", zemin: "bg-soluk" },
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

export const puanYaz = (n: number | null | undefined) =>
  n == null ? "—" : n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const yuzdeYaz = (n: number | null | undefined) =>
  n == null ? "—" : `%${n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** İl adını başlık biçimine çevirir: "AFYONKARAHİSAR" → "Afyonkarahisar" */
export const baslik = (s: string) => s.toLocaleLowerCase("tr").replace(/(^|[\s/(-])(\p{L})/gu, (_, a, b: string) => a + b.toLocaleUpperCase("tr"));
