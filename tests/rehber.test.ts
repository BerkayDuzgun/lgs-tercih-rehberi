// Rehber sayfaları: her bölümün kaynağı sayfa/madde numaralı, başlık ve açıklama sınırda ve tekil, hepsi haritada.
import assert from "node:assert/strict";
import test from "node:test";
import { REHBER, REHBER_SAYFALARI, rehberYolu } from "../src/lib/rehber.ts";

test("her rehber bölümünün kaynağında sayfa, madde, tablo ya da canlı ekran adı var", () => {
  for (const s of REHBER) for (const b of s.bolumler) {
    assert.ok(b.kaynak.length >= 20, `${s.slug}/${b.baslik}`);
    assert.match(b.kaynak, /s\. \d|md\. \d|Tablo|Şekil|EK-|sorgu ekranı/, `${s.slug}/${b.baslik}: ${b.kaynak.slice(0, 80)}`);
  }
});

test("başlık ≤60, açıklama ≤155, ikisi de tekil; slug ve bölüm başlıkları tekil", () => {
  for (const s of REHBER) { assert.ok([...s.title].length <= 60, s.title); assert.ok([...s.description].length <= 155, s.description); }
  for (const k of ["title", "description", "slug", "baslik"] as const) assert.equal(new Set(REHBER.map((s) => s[k])).size, REHBER.length, k);
  for (const s of REHBER) assert.equal(new Set(s.bolumler.map((b) => b.baslik)).size, s.bolumler.length, s.slug);
});

test("bütün rehber sayfaları haritada; yerel yerleştirme rehberi var", () => {
  for (const s of REHBER) assert.ok(REHBER_SAYFALARI.includes(rehberYolu(s)), s.slug);
  assert.ok(REHBER.some((s) => s.slug === "yerel-yerlestirme-nasil-yapilir"));
  assert.equal(REHBER_SAYFALARI.length, REHBER.length + 1);
});

test("rehber içi bağlantılar var olan rehber sayfalarına ve bölümlerine gider", async () => {
  const { slugla } = await import("../src/lib/okulSlug.ts");
  for (const s of REHBER) for (const b of s.bolumler) for (const p of [...b.metin, ...(b.liste ?? [])].flat()) {
    if (typeof p === "string" || !p[1].startsWith("/rehber/")) continue;
    const [yol, capa] = p[1].split("#");
    const hedef = REHBER.find((x) => rehberYolu(x) === yol);
    assert.ok(hedef, `${s.slug}: ${p[1]}`);
    if (capa) assert.ok(hedef.bolumler.some((x) => slugla(x.baslik) === capa), `${s.slug}: #${capa}`);
  }
});
