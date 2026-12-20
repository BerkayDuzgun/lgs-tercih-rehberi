import assert from "node:assert/strict";
import test from "node:test";
import egri from "../public/data/yuzdelik-2026.json" with { type: "json" };
import { DERSLER, puanHesapla, yuzdelik, yuzdeliktenPuan, type Cevap, type DersId } from "../src/lib/hesap.ts";
const hep = (f: (k: number) => Cevap) => Object.fromEntries(DERSLER.map((d) => [d.id, f(d.soru)])) as Record<DersId, Cevap>;
test("uç puanlar", () => {
  assert.ok(Math.abs(puanHesapla(hep((k) => ({ d: k, y: 0 }))) - 500) < 1e-9);
  assert.ok(Math.abs(puanHesapla(hep((k) => ({ d: 0, y: k }))) - 100) < 1e-9);
  assert.ok(Math.abs(puanHesapla(hep(() => ({ d: 0, y: 0 }))) - 200) < 1e-9);
});
test("resmî noktaların hepsinden geçer ve tekdüzedir", () => {
  for (const [s, p] of egri.noktalar) assert.ok(Math.abs(yuzdelik(s!) - p!) < 1e-6, `${s}`);
  for (let s = 100; s < 500; s += 0.25) assert.ok(yuzdelik(s) >= yuzdelik(s + 0.25) - 1e-9, `${s}`);
});
test("ters dönüşüm tutarlı", () => { for (const p of [0.5, 3.45, 20, 62]) assert.ok(Math.abs(yuzdelik(yuzdeliktenPuan(p)) - p) < 0.01); });
test("ortalama öğrencinin puanı medyan civarında", () => {
  const o = Object.fromEntries(DERSLER.map((d) => [d.id, { d: d.soru * d.p, y: d.soru * (1 - d.p) }])) as Record<DersId, Cevap>;
  const y = yuzdelik(puanHesapla(o)); console.log("ortalama", puanHesapla(o).toFixed(1), "yüzdelik", y.toFixed(1)); assert.ok(y > 35 && y < 60);
});

// ——— Yenileme 4 ———
import okullar from "../public/data/okullar.json" with { type: "json" };
import { BOS_CEVAP, cevapCoz, cevapKodla, duzelt, hedefeKacNet, net, netler, puanNetten, TABLO_NOKTALARI, yuzdelikAraligi, type Cevaplar, type Netler } from "../src/lib/hesap.ts";

test("kılavuz md. 11(b): 3 yanlış 1 doğruyu götürür", () => {
  assert.equal(net({ d: 10, y: 3 }), 9);
  assert.equal(net({ d: 0, y: 3 }), -1);
  assert.ok(Math.abs(net({ d: 12, y: 2 }) - (12 - 2 / 3)) < 1e-12);
  // 3 yanlış eklemek ile 1 doğru eksiltmek aynı puanı verir
  const a = duzelt({ tur: { d: 15, y: 0 }, mat: { d: 10, y: 0 } }), b = duzelt({ tur: { d: 16, y: 3 }, mat: { d: 10, y: 0 } });
  assert.ok(Math.abs(puanHesapla(a) - puanHesapla(b)) < 1e-9);
});

test("resmî tablonun en az üç noktası birebir: tam dilim sınırında yüzdelik = tablodaki sayı", () => {
  const ornek: [number, number][] = [[450.99, 2.95], [432.5208, 5.11], [387.5333, 12.33], [299.5123, 35.39], [236.1858, 62.62]];
  for (const [p, y] of ornek) {
    assert.ok(TABLO_NOKTALARI.some(([a, b]) => a === p && b === y), `${p} tabloda`);
    assert.equal(Math.round(yuzdelik(p) * 1e6) / 1e6, y, `${p}`);
  }
  const ar = yuzdelikAraligi(440);
  assert.deepEqual([ar.alt, ar.ust], [[432.5208, 5.11], [450.99, 2.95]]);
});

test("muafiyet md. 11(f): muaf ders, diğer derslerin başarı oranıyla doldurulur", () => {
  const tam = duzelt(Object.fromEntries(DERSLER.map((d) => [d.id, { d: d.soru, y: 0 }])));
  assert.ok(Math.abs(puanHesapla(tam, { din: true, dil: true }) - 500) < 1e-9);
  // Din muafı: din cevapları sonucu değiştirmez
  const c1 = duzelt({ tur: { d: 14, y: 2 }, mat: { d: 9, y: 4 }, din: { d: 10, y: 0 } });
  const c2 = duzelt({ tur: { d: 14, y: 2 }, mat: { d: 9, y: 4 }, din: { d: 0, y: 10 } });
  assert.ok(Math.abs(puanHesapla(c1, { din: true }) - puanHesapla(c2, { din: true })) < 1e-9);
  assert.ok(puanHesapla(c1) > puanHesapla(c2));
});

test("adres kodu gidip gelir, bozuk kod reddedilir", () => {
  const c = duzelt({ tur: { d: 15, y: 3 }, mat: { d: 12, y: 2 }, fen: { d: 18, y: 1 }, ink: { d: 9, y: 0 }, din: { d: 10, y: 0 }, dil: { d: 8, y: 1 } });
  const k = cevapKodla(c);
  assert.equal(k, "15-3.12-2.18-1.9-0.10-0.8-1");
  assert.deepEqual(cevapCoz(k), c);
  for (const kotu of ["", "1-2", "15-6.12-2.18-1.9-0.10-0.8-1", "a-b.1-1.1-1.1-1.1-1.1-1", "21-0.0-0.0-0.0-0.0-0.0-0"]) assert.equal(cevapCoz(kotu), null, kotu);
  assert.deepEqual(cevapCoz(cevapKodla(BOS_CEVAP)), BOS_CEVAP);
});

test("hedefe kaç net: gerçek kayıtlarda önerilen artışla puan ≥ taban", () => {
  const prog = (okullar as { programlar: { id: string; ad: string; taban: number | null }[] }).programlar;
  const hedefler = [prog.find((p) => p.taban != null && p.taban > 470)!, prog.find((p) => p.taban != null && p.taban > 400 && p.taban < 420)!, prog.find((p) => p.taban != null && p.taban < 300)!];
  const ogr = duzelt({ tur: { d: 14, y: 3 }, mat: { d: 8, y: 5 }, fen: { d: 12, y: 3 }, ink: { d: 7, y: 1 }, din: { d: 8, y: 1 }, dil: { d: 6, y: 2 } });
  const n = netler(ogr);
  for (const h of hedefler) {
    const s = hedefeKacNet(n, h.taban!);
    if (s.durum === "zaten") { assert.ok(puanNetten(n) >= h.taban!); continue; }
    assert.equal(s.durum, "secenek", h.ad);
    if (s.durum !== "secenek") continue;
    assert.ok(s.secenekler.length >= 2, `${h.ad} seçenek sayısı ${s.secenekler.length}`);
    for (const x of s.secenekler) {
      const yeni = Object.fromEntries(DERSLER.map((d) => [d.id, n[d.id] + (x.artis[d.id] ?? 0)])) as Netler;
      assert.ok(puanNetten(yeni) >= h.taban! - 1e-9, `${h.ad}: ${JSON.stringify(x.artis)} → ${puanNetten(yeni)}`);
      for (const d of DERSLER) assert.ok(yeni[d.id] <= d.soru + 1e-9, "soru sayısını aşmaz");
    }
    console.log(h.ad, h.taban, "←", puanNetten(n).toFixed(2), s.secenekler.map((x) => `${x.ad}: ${JSON.stringify(x.artis)}`).join(" | "));
  }
  const tam = Object.fromEntries(DERSLER.map((d) => [d.id, d.soru])) as Netler;
  assert.equal(hedefeKacNet(tam, 450).durum, "zaten");
  assert.equal(hedefeKacNet(netler(BOS_CEVAP as Cevaplar), 500.5).durum, "ulasilamaz");
});
