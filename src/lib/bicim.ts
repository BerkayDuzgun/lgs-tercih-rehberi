/** Tüm sayı ve tarih biçimleri tek yerde: tr-TR, eşit genişlikli gösterim için .sayi sınıfıyla kullanın */
const ondalik2 = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const tam = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const esnek = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 });

/** 452,38 · boşsa — */
export const puanYaz = (n: number | null | undefined) => (n == null ? "—" : ondalik2.format(n));
/** %3,45 · boşsa — */
export const yuzdeYaz = (n: number | null | undefined) => (n == null ? "—" : `%${ondalik2.format(n)}`);
/** 14.250 · boşsa — */
export const sayiYaz = (n: number | null | undefined) => (n == null ? "—" : tam.format(n));
/** Kullanıcının girdiği değeri geri yazmak için: 3,5 (gereksiz sıfırsız) */
export const girdiYaz = (n: number | null | undefined) => (n == null ? "" : esnek.format(n).replace(/\./g, ""));
/** "3,45" / "3.45" / " 3,5 " → sayı; geçersizse null */
export const girdiOku = (s: string) => (/^\s*\d+([.,]\d+)?\s*$/.test(s) ? Number(s.trim().replace(",", ".")) : null);
/** 21 Aralık 2026 */
export const tarihYaz = (d: Date | string) =>
  new Date(d).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
/** İl/ilçe adını başlık biçimine çevirir: "AFYONKARAHİSAR" → "Afyonkarahisar" */
export const baslik = (s: string) =>
  s.toLocaleLowerCase("tr").replace(/(^|[\s/(-])(\p{L})/gu, (_, a, b: string) => a + b.toLocaleUpperCase("tr"))
    // bağlaçlar küçük kalır: "Fen ve Sosyal Bilimler Programı"
    .replace(/(?<=\s)(Ve|Veya|İle)(?=\s)/gu, (k) => k.toLocaleLowerCase("tr"));

const BIRLER = ["", "i", "si", "ü", "ü", "i", "sı", "si", "i", "u"];
const ONLAR = ["", "u", "si", "u", "ı", "si", "ı", "i", "i", "ı"];
/**
 * Biçimlenmiş sayının iyelik eki, okunuştaki son sözcüğe göre: "%69,86" → "sı" (seksen altı), "%70,00" → "i" (yetmiş; ,00 okunmaz),
 * "%0,05" → "i" (beş), "100" → "ü" (yüz). Kesme işareti dahil değildir.
 */
export function iyelikEki(metin: string) {
  const [t = "0", o = ""] = metin.replace(/[^\d,]/g, "").split(",");
  const son = Number(/[1-9]/.test(o) ? o : t);
  if (son === 0) return "ı";
  if (son % 10) return BIRLER[son % 10]!;
  if (son % 100) return ONLAR[(son % 100) / 10]!;
  if (son % 1000) return "ü";
  return son % 1e6 ? "i" : "u";
}
