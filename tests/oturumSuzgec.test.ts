// Yenileme 19-b: arama süzgeçleri oturum içinde korunur (sessionStorage "lgs:arama").
import assert from "node:assert/strict";
import test from "node:test";
import { ARAMA_ILK } from "../src/lib/arama.ts";
import { adresteSuzgecVar, suzgecDizgisi, suzgecOku } from "../src/lib/oturumSuzgec.ts";

test("varsayılan durum boş dizgi", () => assert.equal(suzgecDizgisi(ARAMA_ILK), ""));

test("gidiş-dönüş: süzgeçler aynen geri gelir, açık ayrıntı saklanmaz", () => {
  const d = { ...ARAMA_ILK, dilim: 4.14, il: "KOCAELİ", ilce: ["İZMİT", "DERİNCE"], tur: ["anadolu" as const], hazirlik: "var" as const, q: "fen", ayrinti: "323516-1" };
  const s = suzgecDizgisi(d);
  assert.doesNotMatch(s, /ayrinti/);
  assert.deepEqual(suzgecOku(s), { ...d, ayrinti: null });
});

test("tek ilçe ve bozuk değerler", () => {
  assert.deepEqual(suzgecOku(suzgecDizgisi({ ...ARAMA_ILK, il: "KONYA", ilce: ["MERAM"] })).ilce, ["MERAM"]);
  const b = suzgecOku("dilim=900&tur=uydurma&hazirlik=belki");
  assert.equal(b.dilim, ARAMA_ILK.dilim);
  assert.deepEqual(b.tur, []);
  assert.equal(b.hazirlik, "hepsi");
});

test("adreste süzgeç varsa oturum kaydı kullanılmaz", () => {
  assert.equal(adresteSuzgecVar(""), false);
  assert.equal(adresteSuzgecVar("?utm_source=x"), false);
  assert.equal(adresteSuzgecVar("?il=Konya"), true);
  assert.equal(adresteSuzgecVar("?dilim=3,5"), true);
});
