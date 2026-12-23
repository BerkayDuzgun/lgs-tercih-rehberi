// Yenileme 14: paylaşım bağlantısı (?l=) çözümü. Yalnız kodlar ve sıra; bozuk kod sayılır; sınırı aşan kırpılır.
import assert from "node:assert/strict";
import test from "node:test";
import { paylasimCoz } from "../src/lib/paylasim.ts";
import { TERCIH_SINIRI } from "../src/lib/store.ts";

test("sıra korunur, tekrar atlanır", () => {
  assert.deepEqual(paylasimCoz("759587-1,750641-1,759587-1"), { kodlar: ["759587-1", "750641-1"], bozuk: 0, fazla: 0 });
});

test("bozuk kodlar atlanır ve sayılır", () => {
  const r = paylasimCoz("<script>,abc,999999-9, ,750641-1,12-1");
  assert.deepEqual(r.kodlar, ["999999-9", "750641-1"]);
  assert.equal(r.bozuk, 3);
});

test(`${TERCIH_SINIRI} sınırını aşan bağlantı kırpılır`, () => {
  const kod = Array.from({ length: 13 }, (_, i) => `${100000 + i}-1`);
  const r = paylasimCoz(kod.join(","));
  assert.equal(r.kodlar.length, TERCIH_SINIRI);
  assert.deepEqual(r.kodlar, kod.slice(0, TERCIH_SINIRI));
  assert.equal(r.fazla, 3);
});

test("boş değer", () => {
  assert.deepEqual(paylasimCoz(""), { kodlar: [], bozuk: 0, fazla: 0 });
});
