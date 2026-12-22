// Yenileme 9'da eklenen sayı ve hesapların birim testleri. Her biri, sitedeki işlevden bağımsız bir yöntemle yeniden hesaplanır.
import assert from "node:assert/strict";
import test from "node:test";
import { iyelikEki, puanYaz, yuzdeYaz } from "../src/lib/bicim.ts";
import { DERSLER, TOPLAM_SORU, puanNetten, toplamNetten, yuzdelik, type Netler } from "../src/lib/hesap.ts";
import { ilDagilimi } from "../src/lib/ilDagilimi.ts";
import { YON_SINIRLARI } from "../src/lib/yon.ts";
import { OKULLAR, VERI, okulBul, sira } from "../src/lib/yerVerisi.ts";

// ——— İl ve ilçe içindeki sıra ———
/** Bağımsız yöntem: tabana göre azalan sırala, aynı tabanlı ilk okulun yeri + 1 (yarışma sıralaması) */
const kabaSira = (o: (typeof OKULLAR)[number], l: typeof OKULLAR) => {
  const d = l.filter((x) => x.taban != null).sort((a, b) => b.taban! - a.taban!);
  return { k: o.taban == null ? 0 : d.findIndex((x) => x.taban === o.taban) + 1, n: d.length };
};

test("il geneli sıra: Kocaeli Fen Lisesi Kocaeli'de 1.", () => {
  const o = okulBul("kocaeli-fen-lisesi-izmit")!;
  assert.ok(o, "okul bulunmalı");
  const ilde = OKULLAR.filter((x) => x.il === o.il);
  const s = sira(o, ilde);
  assert.equal(s.k, 1);
  assert.equal(o.taban, Math.max(...ilde.flatMap((x) => (x.taban == null ? [] : [x.taban]))), "ilin en yüksek tabanı");
  // Hata buydu: dizideki yer (ilçe adına göre dizili) 1 değildir
  assert.notEqual(ilde.filter((x) => x.taban != null).indexOf(o) + 1, 1);
});

test("sıra, 1444 okulun hepsinde ilde ve ilçede kaba kuvvetle aynı", () => {
  assert.equal(OKULLAR.length, 1444);
  let n = 0;
  for (const o of OKULLAR) {
    for (const l of [OKULLAR.filter((x) => x.il === o.il), OKULLAR.filter((x) => x.ilce === o.ilce)]) {
      assert.deepEqual(sira(o, l), kabaSira(o, l), o.slug);
      n++;
    }
  }
  assert.equal(n, 2888);
});

// ——— Toplam netten puan aralığı ———
/** Bağımsız yöntem: tam sayı netlerin bütün dağılımlarını dolaş (21³·11³ ≈ 12,3 milyon), her toplam için en düşük ve en yüksek puan.
 * Doğrusal bir işlevin uç değeri köşelerdedir; sınırlar tam sayı olduğundan tam sayı dağılımlar köşeleri kapsar. */
const kaba = (() => {
  const W = Object.fromEntries(DERSLER.map((d) => [d.id, d]));
  const sifir = Object.fromEntries(DERSLER.map((d) => [d.id, 0])) as Netler;
  const taban = puanNetten(sifir);
  const k = Object.fromEntries(DERSLER.map((d) => [d.id, puanNetten({ ...sifir, [d.id]: 1 }) - taban]));
  const az = Array<number>(TOPLAM_SORU + 1).fill(Infinity), en = Array<number>(TOPLAM_SORU + 1).fill(-Infinity);
  for (let a = 0; a <= W.tur!.soru; a++) for (let b = 0; b <= W.mat!.soru; b++) for (let c = 0; c <= W.fen!.soru; c++)
    for (let d = 0; d <= W.ink!.soru; d++) for (let e = 0; e <= W.din!.soru; e++) for (let f = 0; f <= W.dil!.soru; f++) {
      const t = a + b + c + d + e + f;
      const p = taban + a * k.tur! + b * k.mat! + c * k.fen! + d * k.ink! + e * k.din! + f * k.dil!;
      if (p < az[t]!) az[t] = p;
      if (p > en[t]!) en[t] = p;
    }
  return { az, en };
})();

test("toplam 70 net: 413,28 – 468,43, orta tahmin arada", () => {
  const r = toplamNetten(70);
  assert.equal(puanYaz(r.az), "413,28");
  assert.equal(puanYaz(r.en), "468,43");
  assert.equal(puanYaz(r.orta), "433,33");
  assert.ok(r.az < r.orta && r.orta < r.en);
});

test("toplam net uçları, 0–90 her tam sayıda kaba kuvvetle aynı", () => {
  for (let t = 0; t <= TOPLAM_SORU; t++) {
    const r = toplamNetten(t);
    assert.ok(Math.abs(r.az - kaba.az[t]!) < 1e-9, `az ${t}`);
    assert.ok(Math.abs(r.en - kaba.en[t]!) < 1e-9, `en ${t}`);
    assert.ok(r.az - 1e-9 <= r.orta && r.orta <= r.en + 1e-9, `orta ${t}`);
  }
  assert.ok(Math.abs(toplamNetten(0).az - 200) < 1e-9 && Math.abs(toplamNetten(TOPLAM_SORU).en - 500) < 1e-9);
});

test("orta tahmin: netler soru sayısıyla orantılı", () => {
  for (const t of [12.5, 45, 70, 88.75]) {
    const n = Object.fromEntries(DERSLER.map((d) => [d.id, (t * d.soru) / TOPLAM_SORU])) as Netler;
    assert.ok(Math.abs(toplamNetten(t).orta - puanNetten(n)) < 1e-9);
    assert.ok(Math.abs(n.tur - n.ink * 2) < 1e-9, "20 soruluk ders 10 soruluğun iki katı");
  }
});

// ——— İllere göre sayılar ———
test("İllere göre: her il sayısı ve uygun sayısı bağımsız sayımla aynı", () => {
  const liste = VERI.programlar, dilim = 3.03;
  const r = ilDagilimi(liste, dilim);
  assert.equal(r.reduce((t, [, x]) => t + x.n, 0), liste.length, "toplam program");
  assert.equal(new Set(r.map(([il]) => il)).size, 81);
  for (const [il, x] of r) {
    const ilde = liste.filter((p) => p.il === il);
    // Bağımsız yön: okulun yaklaşık dilimi / aday dilimi ≥ iddialı sınırı → Hedef ya da Güçlü ihtimal
    const uygun = ilde.filter((p) => p.taban != null && yuzdelik(p.taban) / dilim >= YON_SINIRLARI.iddiali).length;
    assert.deepEqual(x, { n: ilde.length, u: uygun }, il);
  }
  for (let i = 1; i < r.length; i++) {
    const [a, b] = [r[i - 1]![1], r[i]![1]];
    assert.ok(a.u > b.u || (a.u === b.u && a.n >= b.n), "uygun, sonra program sayısına göre azalan");
  }
});

test("İllere göre: fen liseleri, 450 puan", () => {
  const fen = VERI.programlar.filter((p) => p.tur === "fen"), dilim = yuzdelik(450);
  const r = ilDagilimi(fen, dilim);
  assert.equal(r.reduce((t, [, x]) => t + x.n, 0), fen.length);
  assert.ok(r.every(([, x]) => x.u <= x.n));
  const dilimsiz = ilDagilimi(fen, null);
  assert.ok(dilimsiz.every(([, x]) => x.u === 0), "dilim yoksa uygun sayılmaz");
});

// ——— Türkçe iyelik eki ———
/** Bağımsız yöntem: sayıyı Türkçe oku, son sözcüğün ünlü uyumu ve son harfinden eki kur */
const BIR = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
const ON = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
function oku(n: number): string[] {
  if (n === 0) return ["sıfır"];
  const s: string[] = [];
  if (n >= 1000) { const b = Math.floor(n / 1000); if (b > 1) s.push(...oku(b)); s.push("bin"); n %= 1000; }
  if (n >= 100) { const y = Math.floor(n / 100); if (y > 1) s.push(BIR[y]!); s.push("yüz"); n %= 100; }
  if (n >= 10) { s.push(ON[Math.floor(n / 10)]!); n %= 10; }
  if (n > 0) s.push(BIR[n]!);
  return s;
}
function okunusEki(metin: string) {
  const [t, o = ""] = metin.replace(/[^\d,]/g, "").split(",");
  const sozler = /[1-9]/.test(o) ? (o.startsWith("0") ? ["sıfır", ...oku(Number(o))] : oku(Number(o))) : oku(Number(t));
  const son = sozler.at(-1)!;
  const unlu = [...son].reverse().find((h) => "aıeioöuü".includes(h))!;
  const ek = ({ a: "ı", ı: "ı", e: "i", i: "i", o: "u", u: "u", ö: "ü", ü: "ü" } as Record<string, string>)[unlu]!;
  return ("aıeioöuü".includes(son.at(-1)!) ? "s" : "") + ek;
}

test("iyelik eki: bilinen örnekler", () => {
  for (const [m, e] of [["%69,86", "sı"], ["%70,00", "i"], ["%1,00", "i"], ["%0,05", "i"], ["%3,40", "ı"], ["%100,00", "ü"],
    ["%10,00", "u"], ["%20,00", "si"], ["%0,00", "ı"], ["%12,09", "u"], ["%45,30", "u"], ["1.000", "i"]] as const)
    assert.equal(iyelikEki(m), e, m);
});

test("iyelik eki: %0,00–%100,00 arası 10.001 değerin hepsinde okunuşla aynı", () => {
  for (let i = 0; i <= 10000; i++) {
    const m = yuzdeYaz(i / 100);
    assert.equal(iyelikEki(m), okunusEki(m), m);
  }
  for (let n = 0; n <= 5000; n++) assert.equal(iyelikEki(String(n)), okunusEki(String(n)), String(n));
});
