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
