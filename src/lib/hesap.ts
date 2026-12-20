import egri from "../../public/data/yuzdelik-2026.json" with { type: "json" };

/**
 * MSP = 100 + 400 × (TASP − enküçük) / (enbüyük − enküçük). TASP, ham puanlarda doğrusal olduğu için ders
 * ortalamaları sadeleşir; yalnızca katsayı / standart sapma oranları kalır. MEB standart sapmayı yayımlamaz,
 * burada raporun madde güçlüğü (p) ve KR-20 güvenirliğinden (r) kestirilir: s² ≈ k·p·(1−p) / (1 − r·(k−1)/k).
 * En küçük TASP bütün soruları yanlış yapan, en büyüğü hepsini doğru yapan öğrenci kabul edilir.
 */
export const DERSLER = [
  { id: "tur", ad: "Türkçe", soru: 20, katsayi: 4, p: 0.47, r: 0.82 },
  { id: "mat", ad: "Matematik", soru: 20, katsayi: 4, p: 0.28, r: 0.86 },
  { id: "fen", ad: "Fen Bilimleri", soru: 20, katsayi: 4, p: 0.45, r: 0.87 },
  { id: "ink", ad: "T.C. İnkılap Tarihi", soru: 10, katsayi: 1, p: 0.53, r: 0.81 },
  { id: "din", ad: "Din Kültürü", soru: 10, katsayi: 1, p: 0.63, r: 0.72 },
  { id: "dil", ad: "Yabancı Dil", soru: 10, katsayi: 1, p: 0.44, r: 0.88 },
] as const;
export type DersId = (typeof DERSLER)[number]["id"];
export type Cevap = { d: number; y: number };

export const net = ({ d, y }: Cevap) => d - y / 3;

export function puanHesapla(c: Record<DersId, Cevap>): number {
  let pay = 0, payda = 0;
  for (const { id, soru: k, katsayi, p, r } of DERSLER) {
    const sapma = Math.sqrt((k * p * (1 - p)) / (1 - (r * (k - 1)) / k));
    const a = katsayi / sapma;
    pay += a * (net(c[id]) + k / 3);
    payda += (a * 4 * k) / 3;
  }
  return 100 + (400 * pay) / payda;
}

// Tekdüze kübik (Fritsch–Carlson) ara değer: eğri hiçbir yerde ters dönmez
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

/** 2026 dağılımına göre yaklaşık genel yüzdelik dilim (küçük daha iyi) */
export function yuzdelik(puan: number): number {
  const x = Math.min(500, Math.max(100, puan));
  const i = Math.max(0, Math.min(N.length - 2, N.findIndex((n) => n[0] >= x) - 1));
  const h = H[i]!, t = (x - N[i]![0]) / h, t2 = t * t, t3 = t2 * t;
  const v = (2 * t3 - 3 * t2 + 1) * N[i]![1] + (t3 - 2 * t2 + t) * h * M[i]! + (3 * t2 - 2 * t3) * N[i + 1]![1] + (t3 - t2) * h * M[i + 1]!;
  return Math.min(100, Math.max(0.01, v));
}

export function yuzdeliktenPuan(hedef: number): number {
  let a = 100, b = 500;
  for (let i = 0; i < 40; i++) { const o = (a + b) / 2; if (yuzdelik(o) > hedef) a = o; else b = o; }
  return (a + b) / 2;
}
