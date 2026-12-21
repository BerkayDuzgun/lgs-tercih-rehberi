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
test("oturumlar: kılavuz Tablo-1 düzeni ve ara netler", async () => {
  const { OTURUMLAR, oturumOzeti, net } = await import("../src/lib/hesap.ts");
  const soru = (o: (typeof OTURUMLAR)[number]) => o.dersler.reduce((t, id) => t + DERSLER.find((d) => d.id === id)!.soru, 0);
  assert.deepEqual(OTURUMLAR.map(soru), [50, 40]);
  assert.deepEqual(OTURUMLAR.map((o) => o.sure), [75, 80]);
  assert.deepEqual([...OTURUMLAR.flatMap((o) => o.dersler)].sort(), DERSLER.map((d) => d.id).sort());
  const c = { tur: { d: 15, y: 3 }, ink: { d: 8, y: 1 }, din: { d: 9, y: 0 }, dil: { d: 7, y: 3 }, mat: { d: 12, y: 6 }, fen: { d: 14, y: 3 } };
  const s = oturumOzeti(OTURUMLAR[0], c), n = oturumOzeti(OTURUMLAR[1], c);
  assert.ok(Math.abs(s.net - (net(c.tur) + net(c.ink) + net(c.din) + net(c.dil))) < 1e-9);
  assert.ok(Math.abs(n.net - (net(c.mat) + net(c.fen))) < 1e-9);
  assert.equal(s.bos, 50 - 39 - 7);
  const din = oturumOzeti(OTURUMLAR[0], c, { din: true });
  assert.equal(din.soru, 40); assert.equal(din.sure, 60); assert.ok(Math.abs(din.net - (s.net - 9)) < 1e-9);
  assert.equal(oturumOzeti(OTURUMLAR[0], c, { dil: true }).sure, null);
});
test("yerleştirme raporu: arayüzün dayandığı sayılar raporla tutarlı", async () => {
  const y = (await import("../public/data/yerlesim.json", { with: { type: "json" } })).default as any;
  const son = y.tercihSirasi["2026"] as { sira: number; ogrenci: number; yuzde: number }[];
  assert.deepEqual(son.map((x) => x.sira), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.ok(Math.abs(son.reduce((t, x) => t + x.yuzde, 0) - 100) < 0.05);
  assert.ok(Math.abs(son.slice(0, 3).reduce((t, x) => t + x.yuzde, 0) - 71.43) < 1e-9);
  const t = y.dilim5["2026"].Toplam;
  assert.equal(Object.values(t.turler as Record<string, number>).reduce((a, b) => a + b, 0), t.toplam);
  assert.equal(Math.round((t.turler["Fen Lisesi"] / t.toplam) * 10000) / 100, 52.16); // rapor s. 3.1.1: %52,16
  const ilk3 = ["1", "2", "3"].reduce((s, k) => s + y.dilim5["2026"][k].yuzde, 0);
  assert.ok(Math.abs(ilk3 - 69.86) < 1e-9); // rapor: %69,86 ilk üç tercih
  // src/lib/okul.ts TURLER.ad ile aynı olmalı (arayüz tür rengini bu adla bulur)
  const adlar = new Set(["Fen Lisesi", "Anadolu Lisesi", "Sosyal Bilimler Lisesi", "Anadolu İmam Hatip Lisesi", "Mesleki ve Teknik Anadolu Lisesi"]);
  for (const ad of Object.keys(t.turler)) assert.ok(adlar.has(ad), ad);
});
test("gecmis alanı: yoksa boş, varsa süzülüp sıralanır", async () => {
  const { gecmisi } = await import("../src/lib/gecmis.ts");
  assert.deepEqual(gecmisi({}), []);
  assert.deepEqual(gecmisi({ gecmis: null }), []);
  assert.deepEqual(gecmisi({ gecmis: [{ yil: 2025, taban: 480.1, yuzdelik: 1.2 }, { yil: 2024, taban: null, yuzdelik: null }, { yil: 2023, taban: 470, yuzdelik: null }] }),
    [{ yil: 2023, taban: 470, yuzdelik: null }, { yil: 2025, taban: 480.1, yuzdelik: 1.2 }]);
});
test("hedefe kaç net: yanlışlı (kesirli) netlerde ulaşılabilir her taban için seçenek var", async () => {
  const { hedefeKacNet, netler, puanNetten } = await import("../src/lib/hesap.ts");
  const ok = (await import("../public/data/okullar.json", { with: { type: "json" } })).default as { programlar: { taban: number | null }[] };
  const durumlar = [
    { tur: { d: 15, y: 3 }, mat: { d: 12, y: 2 }, fen: { d: 14, y: 4 }, ink: { d: 8, y: 1 }, din: { d: 9, y: 1 }, dil: { d: 7, y: 2 } },
    { tur: { d: 10, y: 10 }, mat: { d: 5, y: 15 }, fen: { d: 9, y: 11 }, ink: { d: 4, y: 5 }, din: { d: 6, y: 4 }, dil: { d: 3, y: 7 } },
  ];
  for (const c of durumlar) for (const muaf of [{}, { din: true }]) {
    const n = netler(c);
    for (const t of new Set(ok.programlar.map((p) => p.taban).filter((x): x is number => x != null))) {
      const s = hedefeKacNet(n, t, muaf);
      if (s.durum !== "secenek") continue;
      assert.ok(s.secenekler.length > 0, `taban ${t} için seçenek yok`);
      for (const o of s.secenekler) {
        assert.ok(o.puan >= t - 1e-9, `${o.ad} ${o.puan} < ${t}`);
        const y = Object.fromEntries(Object.entries(n).map(([k, v]) => [k, v + ((o.artis as Record<string, number>)[k] ?? 0)]));
        for (const d of DERSLER) assert.ok(y[d.id]! <= d.soru + 1e-9, `${d.id} ${y[d.id]}`);
        assert.ok(Math.abs(puanNetten(y as never, muaf) - o.puan) < 1e-9);
      }
    }
  }
});
test("kılavuz md. 11 Tablo-2: ağırlık katsayıları ve soru sayıları resmî tabloyla aynı", () => {
  const resmi: Record<string, [number, number]> = { tur: [4, 20], mat: [4, 20], fen: [4, 20], ink: [1, 10], din: [1, 10], dil: [1, 10] };
  for (const d of DERSLER) assert.deepEqual([d.katsayi, d.soru], resmi[d.id], d.id);
});
test("kılavuz md. 11.2: MSP, TASP'ın 100–500 aralığına doğrusal dönüşümüdür", () => {
  // Doğrusal dönüşümde eşit net artışları eşit puan artışı verir (tek derste)
  const p = (n: number) => puanHesapla({ ...hep(() => ({ d: 0, y: 0 })), tur: { d: n, y: 0 } });
  const a = p(0), b = p(5), c = p(10);
  assert.ok(Math.abs((b - a) - (c - b)) < 1e-9);
  assert.ok(a >= 100 && c <= 500);
});
test("yüzdelik hata payı: json'daki aralıklar 100–500'ü boşluksuz kaplar, sonuç aralığın içindedir", async () => {
  const { yuzdelikHatasi } = await import("../src/lib/hesap.ts");
  const h = (egri as { hata: number[][] }).hata;
  assert.equal(h[0]![0], 100); assert.equal(h.at(-1)![1], 500);
  for (let i = 1; i < h.length; i++) assert.equal(h[i]![0], h[i - 1]![1], `boşluk ${i}`);
  for (let s = 100; s <= 500; s += 0.5) {
    const r = yuzdelikHatasi(s); assert.ok(r, `${s}`);
    const v = yuzdelik(s);
    assert.ok(r.alt <= v && v <= r.ust && r.alt >= 0.01 && r.ust <= 100, `${s}`);
  }
  // Koordinatörün ölçümü: 205–432 arası dar (≤0,9), uçlar geniş
  assert.ok(yuzdelikHatasi(350)!.h <= 0.21);
  assert.ok(yuzdelikHatasi(150)!.h >= 1.4);
});
