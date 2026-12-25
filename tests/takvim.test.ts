// Yenileme 19: LGS takvimi. Veri dosyasındaki tarih, ham MEB PDF'inden yeniden okunup karşılaştırılır.
import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { gunFarki, gunYaz, SINAV, siradaki, TAKVIM, type Adim } from "../src/lib/takvim.ts";

/** PDF akışlarını açıp metin parçalarını (Tj/TJ dizgileri) sırayla birleştirir; boşluksuz döner */
function pdfMetni(dosya: string): string {
  const b = readFileSync(dosya);
  const s = b.toString("latin1");
  const parca: string[] = [];
  const re = /stream\r?\n/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    const bas = m.index + m[0].length;
    let t: string;
    try { t = inflateSync(b.subarray(bas, s.indexOf("endstream", bas))).toString("latin1"); } catch { continue; }
    for (const bt of t.match(/BT[\s\S]*?ET/g) ?? [])
      parca.push((bt.match(/\((?:\\.|[^\\)])*\)/g) ?? []).map((x) => x.slice(1, -1).replace(/\\(.)/g, "$1")).join(""));
  }
  return parca.join("").replace(/\s+/g, "");
}

const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

test("ham PDF değişmedi (SHA-256)", () => {
  const h = createHash("sha256").update(readFileSync(TAKVIM.kaynak.dosya)).digest("hex");
  assert.equal(h, TAKVIM.kaynak.sha256);
});

test("merkezî sınav tarihi ham PDF'teki satırla aynı", () => {
  const metin = pdfMetni(TAKVIM.kaynak.dosya);
  const i = metin.indexOf(SINAV.kod!);
  assert.ok(i >= 0, `${SINAV.kod} PDF'te yok`);
  // Satır kodundan sonraki ilk "gün Ay yıl" (ay adı ASCII harflerle eşleşir: Haziran)
  const t = metin.slice(i).match(new RegExp(`(\\d{1,2})(${AYLAR.join("|")})(\\d{4})`));
  assert.ok(t, "tarih okunamadı");
  const iso = `${t[3]}-${String(AYLAR.indexOf(t[2]!) + 1).padStart(2, "0")}-${t[1]!.padStart(2, "0")}`;
  assert.equal(iso, SINAV.tarih);
  assert.equal(Number(t[3]), TAKVIM.yil);
});

test("açıklanmamış adımlar null, tarih uydurulmaz", () => {
  assert.deepEqual(TAKVIM.adimlar.filter((a) => a.tarih).map((a) => a.id), ["sinav"]);
});

test("gün yazımı ve gün farkı", () => {
  assert.equal(gunYaz("2027-06-13"), "13 Haziran 2027 Pazar");
  assert.equal(gunFarki("2026-12-25", "2027-06-13"), 170);
  assert.equal(gunFarki("2027-03-27", "2027-03-28"), 1);
});

test("sıradaki adım bugüne göre", () => {
  const l: Adim[] = [{ id: "a", ad: "A", tarih: null }, { id: "b", ad: "B", tarih: "2027-06-13" }, { id: "c", ad: "C", tarih: "2027-07-01" }];
  assert.deepEqual(siradaki(l, "2027-06-12"), { durum: "yaklasan", adim: l[1], kalan: 1 });
  assert.deepEqual(siradaki(l, "2027-06-13"), { durum: "bugun", adim: l[1] });
  assert.deepEqual(siradaki(l, "2027-06-14"), { durum: "yaklasan", adim: l[2], kalan: 17 });
  assert.deepEqual(siradaki(l, "2027-07-02"), { durum: "gecti", son: l[2] });
  assert.equal(siradaki([{ id: "a", ad: "A", tarih: null }], "2027-01-01"), null);
});
