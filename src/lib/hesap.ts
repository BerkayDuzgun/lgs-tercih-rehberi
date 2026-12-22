import egri from "../../public/data/yuzdelik-2026.json" with { type: "json" };

/**
 * LGS hesap motoru (saf modül, tarayıcı ve Node'da aynı çalışır). Bütün katsayılar MEB belgelerinden gelir:
 *
 * - Net kuralı: "Her bir öğrencinin her bir alt testine ait ham puanı, ilgili teste ait doğru cevap sayısından
 *   yanlış cevap sayısının üçte biri çıkarılarak bulunur." Sınavla Öğrenci Alacak Ortaöğretim Kurumlarına İlişkin
 *   Merkezî Sınav Başvuru ve Uygulama Kılavuzu 2026, md. 11(b), s. 13; aynı ifade MEB 2026 Merkezî Sınav Raporu
 *   bölüm 1.3, adım 2'de (s. 11). Yani 3 yanlış 1 doğruyu götürür.
 * - Katsayılar: Kılavuz Tablo-2 / Merkezî Sınav Raporu Tablo 7 (Türkçe, Matematik, Fen 4; diğerleri 1).
 * - Muafiyet: Kılavuz md. 11(f), s. 13.
 * - MSP = 100 + 400 × (TASP − enküçük) / (enbüyük − enküçük) (Merkezî Sınav Raporu bölüm 1.3, adım 8).
 *   TASP ham puanlarda doğrusal olduğu için ders ortalamaları sadeleşir; yalnızca katsayı / standart sapma oranı kalır.
 *   MEB standart sapmayı yayımlamaz; burada Rapor Tablo 8'deki ortalama madde güçlüğü (p) ve KR-20 güvenirliğinden (r)
 *   kestirilir: s² ≈ k·p·(1−p) / (1 − r·(k−1)/k). Bu yüzden sonuç YAKLAŞIKTIR.
 * - Puan → yüzdelik: public/data/yuzdelik-2026.json (kaynağı dosyanın "kaynak" alanında).
 */
export const DERSLER = [
  { id: "tur", ad: "Türkçe", kisa: "Türkçe", soru: 20, katsayi: 4, p: 0.47, r: 0.82 },
  { id: "mat", ad: "Matematik", kisa: "Matematik", soru: 20, katsayi: 4, p: 0.28, r: 0.86 },
  { id: "fen", ad: "Fen Bilimleri", kisa: "Fen", soru: 20, katsayi: 4, p: 0.45, r: 0.87 },
  { id: "ink", ad: "T.C. İnkılap Tarihi", kisa: "İnkılap", soru: 10, katsayi: 1, p: 0.53, r: 0.81 },
  { id: "din", ad: "Din Kültürü", kisa: "Din", soru: 10, katsayi: 1, p: 0.63, r: 0.72 },
  { id: "dil", ad: "Yabancı Dil", kisa: "Yabancı dil", soru: 10, katsayi: 1, p: 0.44, r: 0.88 },
] as const;
export type DersId = (typeof DERSLER)[number]["id"];
export type Cevap = { d: number; y: number };
export type Cevaplar = Record<DersId, Cevap>;
export type Netler = Record<DersId, number>;
/** Kılavuz md. 11(f): din kültürü ve/veya yabancı dilden muaf öğrenciler */
export type Muaf = { din?: boolean; dil?: boolean };
export const MUAF_OLABILIR = ["din", "dil"] as const;

export const KAYNAK = {
  net: "MEB 2026 Merkezî Sınav Başvuru ve Uygulama Kılavuzu, md. 11(b), s. 13",
  katsayi: "MEB 2026 Merkezî Sınav Raporu, Tablo 7",
  sapma: "MEB 2026 Merkezî Sınav Raporu, Tablo 8 (madde güçlüğü ve KR-20 güvenirliği)",
  muaf: "MEB 2026 Merkezî Sınav Başvuru ve Uygulama Kılavuzu, md. 11(f), s. 13",
  olcek: "MEB 2026 Merkezî Sınav Raporu, bölüm 1.3",
  oturum: "MEB 2026 Merkezî Sınav Başvuru ve Uygulama Kılavuzu, md. 9 Tablo-1 ve md. 10(b)-(c)",
  yuzdelik: egri.kaynak,
} as const;

/** Kılavuz md. 9 Tablo-1: birinci oturum sözel (50 soru, 75 dk), ikinci oturum sayısal (40 soru, 80 dk); ders sırası kitapçıktaki gibi */
export const OTURUMLAR = [
  { id: "sozel", ad: "Sözel bölüm", sira: 1, dersler: ["tur", "ink", "din", "dil"], sure: 75 },
  { id: "sayisal", ad: "Sayısal bölüm", sira: 2, dersler: ["mat", "fen"], sure: 80 },
] as const satisfies readonly { id: string; ad: string; sira: number; dersler: readonly DersId[]; sure: number }[];
/** Oturumun ara neti: muaf dersler sayılmaz. Süre md. 10(c): yalnız din kültüründen muafa birinci oturum 60 dk;
 *  yabancı dil muafiyeti özel eğitim ek süresiyle değiştiği için (md. 10(ç)) süre o durumda null döner. */
export function oturumOzeti(o: (typeof OTURUMLAR)[number], c: Cevaplar, muaf: Muaf = {}) {
  const sayilan = o.dersler.filter((id) => !(id === "din" && muaf.din) && !(id === "dil" && muaf.dil));
  const soru = sayilan.reduce((t, id) => t + DERSLER.find((d) => d.id === id)!.soru, 0);
  const toplam = sayilan.reduce((t, id) => t + net(c[id]), 0);
  const d = sayilan.reduce((t, id) => t + c[id].d, 0), y = sayilan.reduce((t, id) => t + c[id].y, 0);
  const sure = o.id === "sayisal" ? o.sure : muaf.dil ? null : muaf.din ? 60 : o.sure;
  return { net: toplam, soru, d, y, bos: soru - d - y, sure };
}

export const BOS_CEVAP = Object.fromEntries(DERSLER.map((d) => [d.id, { d: 0, y: 0 }])) as Cevaplar;

/** Kılavuz md. 11(b): net = doğru − yanlış / 3 */
export const net = ({ d, y }: Cevap) => d - y / 3;
export const netler = (c: Cevaplar) => Object.fromEntries(DERSLER.map((d) => [d.id, net(c[d.id])])) as Netler;

const sapma = (k: number, p: number, r: number) => Math.sqrt((k * p * (1 - p)) / (1 - (r * (k - 1)) / k));
/** Dersin bir netinin TASP'a ağırlığı: katsayı / standart sapma */
const AGIRLIK = Object.fromEntries(DERSLER.map((d) => [d.id, d.katsayi / sapma(d.soru, d.p, d.r)])) as Record<DersId, number>;
/** En düşükten (hepsi yanlış: −k/3) itibaren katkı ve en çok katkı */
const katki = (id: DersId, n: number) => AGIRLIK[id] * (n + DERSLER.find((d) => d.id === id)!.soru / 3);
const enCok = (id: DersId) => (AGIRLIK[id] * 4 * DERSLER.find((d) => d.id === id)!.soru) / 3;
const sayilir = (id: DersId, m: Muaf) => !(id === "din" && m.din) && !(id === "dil" && m.dil);

/**
 * Netlerden yaklaşık MSP. Muaf derslerin ağırlıklı puanı md. 11(f)'ye göre diğer derslerin başarı oranıyla doldurulur;
 * bu, muaf dersleri hesaptan çıkarıp kalanları 100–500'e ölçeklemekle aynı sonucu verir.
 */
export function puanNetten(n: Netler, muaf: Muaf = {}): number {
  let pay = 0, payda = 0;
  for (const { id } of DERSLER) if (sayilir(id, muaf)) { pay += katki(id, n[id]); payda += enCok(id); }
  return 100 + (400 * pay) / payda;
}
export const puanHesapla = (c: Cevaplar, muaf: Muaf = {}) => puanNetten(netler(c), muaf);

const SIFIR = Object.fromEntries(DERSLER.map((d) => [d.id, 0])) as Netler;
export const TOPLAM_SORU = DERSLER.reduce((t, d) => t + d.soru, 0);
/** Bir netin puana katkısı (puan netlerde doğrusaldır) */
const BIRIM = Object.fromEntries(DERSLER.map((d) => [d.id, puanNetten({ ...SIFIR, [d.id]: 1 }) - puanNetten(SIFIR)])) as Record<DersId, number>;
const AGIR_ONCE = [...DERSLER].sort((a, b) => BIRIM[b.id] - BIRIM[a.id]);
/** Yalnız toplam net: netler soru sayısına göre dağılmış varsayılır; aralık, netlerin en çok ve en az puan getiren derslerde toplandığı uçlardır (yanlışsız) */
export function toplamNetten(t: number) {
  const dagit = (sira: typeof AGIR_ONCE) => {
    let k = t; const n = { ...SIFIR };
    for (const d of sira) { const x = Math.min(d.soru, k); n[d.id] = x; k -= x; }
    return puanNetten(n);
  };
  return {
    orta: puanNetten(Object.fromEntries(DERSLER.map((d) => [d.id, (t * d.soru) / TOPLAM_SORU])) as Netler),
    en: dagit(AGIR_ONCE), az: dagit([...AGIR_ONCE].reverse()),
  };
}

type Adim = { id: DersId; ad: string; d: number; y: number; net: number; katsayi: number; sapma: number; katki: number; enCok: number; muaf: boolean };
/** "Nasıl hesaplandı?" için ders ders adımlar */
export function adimlar(c: Cevaplar, muaf: Muaf = {}): Adim[] {
  return DERSLER.map((d) => ({
    id: d.id, ad: d.ad, d: c[d.id].d, y: c[d.id].y, net: net(c[d.id]), katsayi: d.katsayi, sapma: sapma(d.soru, d.p, d.r),
    katki: katki(d.id, net(c[d.id])), enCok: enCok(d.id), muaf: !sayilir(d.id, muaf),
  }));
}

/** Girdi düzeltme: doğru + yanlış soru sayısını aşamaz, negatif ve kesirli olamaz */
export function duzelt(c: Partial<Record<string, Partial<Cevap>>>): Cevaplar {
  return Object.fromEntries(DERSLER.map(({ id, soru }) => {
    const t = (v: unknown) => Math.max(0, Math.min(soru, Math.floor(Number(v) || 0)));
    const d = t(c[id]?.d), y = Math.min(soru - d, t(c[id]?.y));
    return [id, { d, y }];
  })) as Cevaplar;
}

/** Adres kodu: Türkçe, Matematik, Fen, İnkılap, Din, Dil sırasıyla "doğru-yanlış" çiftleri, noktayla ayrılır: 15-3.12-2.… */
export const cevapKodla = (c: Cevaplar) => DERSLER.map((d) => `${c[d.id].d}-${c[d.id].y}`).join(".");
export function cevapCoz(s: string | null | undefined): Cevaplar | null {
  if (!s) return null;
  const p = s.split(".");
  if (p.length !== DERSLER.length || !p.every((x) => /^\d{1,2}-\d{1,2}$/.test(x))) return null;
  const ham = Object.fromEntries(DERSLER.map((d, i) => { const [a, b] = p[i]!.split("-"); return [d.id, { d: Number(a), y: Number(b) }]; }));
  const c = duzelt(ham);
  return cevapKodla(c) === s ? c : null;
}
export const bosMu = (c: Cevaplar) => DERSLER.every((d) => c[d.id].d + c[d.id].y === 0);

// ——— Puan → yüzdelik ———
// Tekdüze kübik (Fritsch–Carlson) ara değer: eğri tablo noktalarından birebir geçer ve hiçbir yerde ters dönmez
const N = [...egri.noktalar].sort((a, b) => a[0]! - b[0]!) as [number, number][];
const H = N.slice(1).map((n, i) => n[0] - N[i]![0]);
const E = N.slice(1).map((n, i) => (n[1] - N[i]![1]) / H[i]!);
const M = N.map((_, i) => {
  const a = E[i - 1], b = E[i];
  if (a === undefined) return b!;
  if (b === undefined) return a;
  if (a * b <= 0) return 0;
  const h0 = H[i - 1]!, h1 = H[i]!, w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
  return (w1 + w2) / (w1 / a + w2 / b);
});
/** Eğrinin dayandığı tablo noktaları: [puan, yüzdelik] */
export const TABLO_NOKTALARI: readonly (readonly [number, number])[] = N;

/** 2026 dağılımına göre yaklaşık genel yüzdelik dilim (küçük daha iyi) */
export function yuzdelik(puan: number): number {
  const x = Math.min(500, Math.max(100, puan));
  const i = Math.max(0, Math.min(N.length - 2, N.findIndex((n) => n[0] >= x) - 1));
  const h = H[i]!, t = (x - N[i]![0]) / h, t2 = t * t, t3 = t2 * t;
  const v = (2 * t3 - 3 * t2 + 1) * N[i]![1] + (t3 - 2 * t2 + t) * h * M[i]! + (3 * t2 - 2 * t3) * N[i + 1]![1] + (t3 - t2) * h * M[i + 1]!;
  return Math.min(100, Math.max(0.01, v));
}
/** Yüzdelik için iki komşu tablo noktası: sonucun dayandığı aralık (ekranda "≈ %3,4 (tablo: %2,95–%5,11)") */
export function yuzdelikAraligi(puan: number): { alt: [number, number]; ust: [number, number] } {
  const x = Math.min(500, Math.max(100, puan));
  const i = Math.max(0, Math.min(N.length - 2, N.findIndex((n) => n[0] >= x) - 1));
  return { alt: N[i]!, ust: N[i + 1]! };
}

/** Eğrinin ölçülmüş hata payı (yuzdelik-2026.json "hata": [altPuan, ustPuan, ±dilim]; birini dışarıda bırak, scripts/yuzdelik_hata.py).
 *  Aralık eğrinin resmî noktalardan sapmasıdır; yıllar arası dağılım kaymasını içermez. */
const HATA = (egri as { hata?: number[][] }).hata ?? [];
export function yuzdelikHatasi(puan: number): { h: number; alt: number; ust: number } | null {
  const x = Math.min(500, Math.max(100, puan));
  const s = HATA.find(([a, b]) => x >= a! && x <= b!);
  if (!s) return null;
  const v = yuzdelik(puan), h = s[2]!;
  return { h, alt: Math.max(0.01, v - h), ust: Math.min(100, v + h) };
}

export function yuzdeliktenPuan(hedef: number): number {
  let a = 100, b = 500;
  for (let i = 0; i < 40; i++) { const o = (a + b) / 2; if (yuzdelik(o) > hedef) a = o; else b = o; }
  return (a + b) / 2;
}

// ——— "Hedefe kaç net?" ———
export type Secenek = { ad: string; artis: Partial<Netler>; toplam: number; puan: number };
type HedefSonucu =
  | { durum: "zaten"; puan: number }
  | { durum: "ulasilamaz"; enCok: number }
  | { durum: "secenek"; puan: number; secenekler: Secenek[] };

const BOSLUK = (n: Netler, id: DersId) => DERSLER.find((d) => d.id === id)!.soru - n[id];

/** Hedef puana ulaştıran birkaç somut seçenek. Adımlar tam net (boş bir soruyu doğruya çevirmek = +1 net);
 *  bir dersin kalan payı kesirliyse (ör. 2 yanlış → 2⅔ net yer) son adım o kesrin tamamıdır, böylece yanlışlı
 *  netlerde de tavana kadar her yol denenir. */
export function hedefeKacNet(n: Netler, hedef: number, muaf: Muaf = {}): HedefSonucu {
  const simdi = puanNetten(n, muaf);
  if (simdi >= hedef) return { durum: "zaten", puan: simdi };
  const tam = Object.fromEntries(DERSLER.map((d) => [d.id, d.soru])) as Netler;
  const tavan = puanNetten(tam, muaf);
  if (tavan < hedef - 1e-9) return { durum: "ulasilamaz", enCok: tavan };
  const dersler = DERSLER.filter((d) => sayilir(d.id, muaf)).map((d) => d.id);
  const payda = dersler.reduce((t, id) => t + enCok(id), 0);
  const yer = (id: DersId) => Math.max(0, BOSLUK(n, id));
  const uygula = (a: Partial<Netler>) => puanNetten(Object.fromEntries(DERSLER.map((d) => [d.id, n[d.id] + (a[d.id] ?? 0)])) as Netler, muaf);
  const sec: Secenek[] = [];
  const ekle = (ad: string, a: Partial<Netler>) => {
    const temiz = Object.fromEntries(Object.entries(a).filter(([, v]) => v! > 1e-9)) as Partial<Netler>;
    const p = uygula(temiz);
    if (p < hedef - 1e-9) return;
    const anahtar = JSON.stringify(Object.entries(temiz).sort());
    if (sec.some((s) => JSON.stringify(Object.entries(s.artis).sort()) === anahtar)) return;
    sec.push({ ad, artis: temiz, toplam: Object.values(temiz).reduce((x, y) => x + y!, 0), puan: p });
  };
  // 1) Tek ders: yalnızca o derste artış
  for (const id of dersler) {
    const gerek = Math.ceil((hedef - simdi) / ((400 * AGIRLIK[id]) / payda) - 1e-9);
    const ad = `Yalnızca ${DERSLER.find((d) => d.id === id)!.kisa}`;
    if (Math.max(1, gerek) <= yer(id) + 1e-9) ekle(ad, { [id]: Math.max(1, gerek) });
    else ekle(ad, { [id]: yer(id) }); // tam adım sığmıyorsa dersin bütün kalan payı (ekle, hedefe ulaşmıyorsa eklemez)
  }
  // 2) Dengeli: verilen ders kümesinde her birine +k (yer kalmayan derste tavanında kalır)
  const dengeli = (ad: string, kume: DersId[]) => {
    for (let k = 1; k <= 21; k++) {
      const a = Object.fromEntries(kume.map((id) => [id, Math.min(k, yer(id))])) as Partial<Netler>;
      if (uygula(a) >= hedef - 1e-9) { ekle(ad, a); return; }
    }
  };
  dengeli("Sayısal iki derste", dersler.filter((id) => id === "mat" || id === "fen"));
  dengeli("Türkçe, Matematik, Fen'de", dersler.filter((id) => id === "tur" || id === "mat" || id === "fen"));
  dengeli("Her derste", dersler);
  // 3) Açgözlü: her adımda en çok puan getiren derse +1 (en az toplam net)
  const a: Partial<Netler> = {};
  for (let i = 0; i < 100 && uygula(a) < hedef - 1e-9; i++) {
    const kalan = (id: DersId) => yer(id) - (a[id] ?? 0);
    const tam = dersler.filter((id) => kalan(id) >= 1 - 1e-9).sort((x, y) => AGIRLIK[y] - AGIRLIK[x])[0];
    const aday = tam ?? dersler.filter((id) => kalan(id) > 1e-9).sort((x, y) => AGIRLIK[y] - AGIRLIK[x])[0];
    if (!aday) break;
    a[aday] = (a[aday] ?? 0) + Math.min(1, kalan(aday));
  }
  ekle("En az net", a);
  sec.sort((x, y) => x.toplam - y.toplam || Object.keys(x.artis).length - Object.keys(y.artis).length);
  return { durum: "secenek", puan: simdi, secenekler: sec.slice(0, 4) };
}
export { AGIRLIK as NET_AGIRLIGI };
