// Yenileme 11: tür, il × tür ve "en yüksek tabanlı" sayfaları. Sayılar ham veriden ayrı bir yöntemle yeniden hesaplanır.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  EN_YUKSEK, EN_YUKSEK_N, IL_TUR_ESIGI, IL_TUR_PAY, IL_TUR_TABAN_ESIGI, TUR_GRUPLARI, TUR_SAYFALARI, ilTurYolu, turMeta, turYolu,
} from "../src/lib/turVerisi.ts";

/** Ham veri: sitenin okuduğu dosyanın kendisi */
const HAM = JSON.parse(readFileSync("public/data/okullar.json", "utf8")).programlar as { id: string; kod: string; il: string; tur: string; taban: number | null }[];
const meta = (m: ReturnType<typeof turMeta>) => ({ t: String(m.title), d: String(m.description) });

test("tür grupları ham veriyle aynı sayıda program içerir ve taban sırasındadır", () => {
  for (const g of TUR_GRUPLARI) {
    assert.equal(g.programlar.length, HAM.filter((p) => p.tur === g.tur).length, g.tur);
    const t = g.programlar.map((p) => p.taban ?? -1);
    assert.deepEqual(t, [...t].sort((a, b) => b - a), `${g.tur} sırası`);
  }
  assert.equal(TUR_GRUPLARI.reduce((t, g) => t + g.programlar.length, 0), HAM.filter((p) => p.tur !== "diger").length);
});

test("il × tür sayfası yalnız ölçütü geçen çiftlerde açılır", () => {
  let acik = 0, kapali = 0;
  for (const g of TUR_GRUPLARI) for (const x of g.iller) {
    const ham = HAM.filter((p) => p.il === x.il.ham && p.tur === g.tur), ilToplam = HAM.filter((p) => p.il === x.il.ham).length;
    assert.equal(x.programlar.length, ham.length, `${g.tur}/${x.il.ad}`);
    const bekle = ham.length >= IL_TUR_ESIGI && ham.filter((p) => p.taban != null).length >= IL_TUR_TABAN_ESIGI && ham.length <= ilToplam * IL_TUR_PAY;
    assert.equal(x.sayfa, bekle, `${g.tur}/${x.il.ad} ölçüt`);
    if (x.sayfa) acik++; else kapali++;
    assert.equal(TUR_SAYFALARI.includes(ilTurYolu(g, x.il)), bekle, `${g.tur}/${x.il.ad} haritada`);
  }
  assert.ok(acik > 0 && kapali > 0);
});

test("başlıklar tekil, en çok 60; açıklamalar tekil, en çok 155 karakter", () => {
  const l = TUR_GRUPLARI.flatMap((g) => [meta(turMeta(g)), ...g.iller.filter((x) => x.sayfa).map((x) => meta(turMeta(g, x.il)))]);
  for (const { t, d } of l) { assert.ok([...t].length <= 60, t); assert.ok([...d].length <= 155, d); assert.ok(!t.endsWith("…"), t); }
  assert.equal(new Set(l.map((x) => x.t)).size, l.length, "başlıklar tekil");
  assert.equal(new Set(l.map((x) => x.d)).size, l.length, "açıklamalar tekil");
});

test("harita: tür merkezi, her tür, ölçütü geçen il × tür ve en yüksek listesi; tekrar yok", () => {
  const il = TUR_GRUPLARI.reduce((t, g) => t + g.iller.filter((x) => x.sayfa).length, 0);
  assert.equal(TUR_SAYFALARI.length, 1 + TUR_GRUPLARI.length + il + 1);
  assert.equal(new Set(TUR_SAYFALARI).size, TUR_SAYFALARI.length);
  for (const g of TUR_GRUPLARI) assert.ok(TUR_SAYFALARI.includes(turYolu(g)));
});

test("en yüksek tabanlı liste: okul başına en yüksek taban, en az N okul, sınırdaki eşitler dahil", () => {
  const okul = new Map<string, number>();
  for (const p of HAM) if (p.taban != null && p.taban > (okul.get(p.kod) ?? -1)) okul.set(p.kod, p.taban);
  const sirali = [...okul.values()].sort((a, b) => b - a), sinir = sirali[EN_YUKSEK_N - 1]!;
  assert.equal(EN_YUKSEK.length, sirali.filter((t) => t >= sinir).length);
  assert.ok(EN_YUKSEK.length >= EN_YUKSEK_N);
  for (const { okul: o, sira } of EN_YUKSEK) {
    assert.equal(o.taban, okul.get(o.kod), o.ad);
    assert.equal(sira, sirali.filter((t) => t > o.taban!).length + 1, `${o.ad} sırası`);
  }
});
