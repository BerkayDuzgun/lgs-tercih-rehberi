// Yenileme 14: "Çok zor" kademesi. Eşik sınırı, Tofaş Fen örneği ve eski üç kademenin değişmediği kayıtlar.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { yuzdelik } from "../src/lib/hesap.ts";
import type { Program } from "../src/lib/okul.ts";
import { YONLER, YON_SINIRLARI, YON_SIRASI, bosYonSayaci, cokZorCogu, oranYonu, yon, yonAciklama } from "../src/lib/yon.ts";

const HAM = JSON.parse(readFileSync("public/data/okullar.json", "utf8")).programlar as Program[];

test("eşik değerleri ve sıra", () => {
  assert.equal(YON_SINIRLARI.cokZor, 0.5);
  assert.equal(YON_SINIRLARI.iddiali, 0.7);
  assert.equal(YON_SINIRLARI.guclu, 1.3);
  assert.deepEqual(YON_SIRASI, ["cokzor", "iddiali", "hedef", "guclu"]);
  assert.equal(YONLER.cokzor.ad, "Çok zor");
});

test("eşik sınırında: 0,5'in hemen altı Çok zor, kendisi İddialı", () => {
  assert.equal(oranYonu(0.4999), "cokzor");
  assert.equal(oranYonu(0.5), "iddiali");
  assert.equal(oranYonu(0.6999), "iddiali");
  assert.equal(oranYonu(0.7), "hedef");
  assert.equal(oranYonu(1.2999), "hedef");
  assert.equal(oranYonu(1.3), "guclu");
  assert.equal(oranYonu(0), "cokzor");
});

test("Tofaş Fen Lisesi örneği", () => {
  const t = HAM.find((p) => p.ad === "Tofaş Fen Lisesi" && p.il === "BURSA");
  assert.ok(t && t.taban != null, "Tofaş Fen verisi");
  const okul = yuzdelik(t.taban!);
  // Adayın dilimi tam eşikte: okul / aday = 0,5 → İddialı; biraz daha iyi aday → Çok zor değil, biraz kötü → Çok zor
  assert.equal(yon(t, okul / 0.5), "iddiali");
  assert.equal(yon(t, (okul / 0.5) * 1.001), "cokzor");
  assert.equal(yon(t, (okul / 0.5) * 0.999), "iddiali");
  // Puanla: 450 ve 470 Çok zor, 480 İddialı, 490 Hedef
  assert.equal(yon(t, yuzdelik(450)), "cokzor");
  assert.equal(yon(t, yuzdelik(470)), "cokzor");
  assert.equal(yon(t, yuzdelik(480)), "iddiali");
  assert.equal(yon(t, yuzdelik(490)), "hedef");
});

test("mevcut kademeler değişmedi: Çok zor dışındaki her kayıt eski ölçütle aynı, Çok zor olanlar eskiden İddialıydı", () => {
  const eski = (oran: number) => (oran < 0.7 ? "iddiali" : oran < 1.3 ? "hedef" : "guclu");
  let cz = 0, n = 0;
  for (const aday of [0.5, 1, 3, 5, 10, 20, 40]) {
    for (const p of HAM) {
      if (p.taban == null) { assert.equal(yon(p, aday), null); continue; }
      const oran = yuzdelik(p.taban) / aday, y = yon(p, aday)!;
      n++;
      if (y === "cokzor") { cz++; assert.equal(eski(oran), "iddiali", p.id); assert.ok(oran < 0.5); }
      else assert.equal(y, eski(oran), p.id);
    }
  }
  assert.ok(cz > 0 && n > 10000, `${cz}/${n}`);
});

test("açıklama sınırları sayıyla verir", () => {
  assert.match(yonAciklama("cokzor", 3), /%1,50 ya da daha küçük/);
  assert.match(yonAciklama("iddiali", 3), /%1,50 ile %2,10 arası/);
  assert.match(yonAciklama("cokzor", null), /yarısından küçük/);
});

test("denge uyarısı: yarıdan fazlası Çok zor", () => {
  const d = (cz: number, diger: number) => ({ ...bosYonSayaci(), cokzor: cz, guclu: diger });
  assert.equal(cokZorCogu(d(2, 2), 4), false);
  assert.equal(cokZorCogu(d(3, 2), 5), true);
  assert.equal(cokZorCogu(d(0, 0), 0), false);
});
