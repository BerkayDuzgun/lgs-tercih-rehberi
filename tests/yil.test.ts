// Yenileme 15: yıl geçişi. Yıllar src/lib/yil.ts'te; kodda sabit yazılmış yıl yalnız izinli (alıntı) yerlerde kalır.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { EGRI_YILI, KAYNAK_YILI, VERI_YILI } from "../src/lib/yil.ts";

/** Sabit yılın kalabileceği dosyalar ve nedeni */
const IZINLI: Record<string, string> = {
  "src/lib/yil.ts": "yıl sabitlerinin kendisi",
  "src/lib/hesap.ts": "eğri dosyasının içe aktarılması ve KAYNAK alıntıları (madde ve sayfa numarasıyla)",
  "src/lib/rehber.ts": "rehber bölümleri: belge ve sayfa numarasıyla alıntı; yeni belgeyle elle doğrulanır",
  "src/app/sss/page.tsx": "SSS yanıtları: alıntılanan takvim ve kurallar; yeni belgeyle elle doğrulanır",
  "src/app/gizlilik-politikasi/page.tsx": "metnin son güncelleme tarihi",
  "src/app/cerez-politikasi/page.tsx": "metnin son güncelleme tarihi",
  "src/lib/site.ts": "içerik tarihi (ICERIK_TARIHI)",
  "src/components/DenemeTakibi.tsx": "tarih ayrıştırmada yedek değer",
};

const dosyalar = (k: string): string[] => readdirSync(k).flatMap((a) => {
  const y = join(k, a).replaceAll("\\", "/");
  return statSync(y).isDirectory() ? dosyalar(y) : /\.(ts|tsx)$/.test(a) ? [y] : [];
});
const yorumsuz = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "").split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");

test("kodda sabit yazılmış yıl yalnız izinli dosyalarda", () => {
  const bulgu = dosyalar("src").filter((f) => !IZINLI[f]).flatMap((f) =>
    yorumsuz(readFileSync(f, "utf8")).split("\n").filter((l) => /(?<![\d-])20[2-3]\d(?![\d-])/.test(l)).map((l) => `${f}: ${l.trim().slice(0, 100)}`));
  assert.deepEqual(bulgu, [], "Yılı src/lib/yil.ts sabitlerinden biriyle yaz");
});

test("eğri yılı eğri dosyasından, veri yılı okuma tarihiyle tutarlı", () => {
  const egri = JSON.parse(readFileSync("public/data/yuzdelik-2026.json", "utf8"));
  assert.equal(EGRI_YILI, egri.yil);
  const okundu = JSON.parse(readFileSync("public/data/okullar.json", "utf8")).okundu as string;
  assert.ok(Number(okundu.slice(0, 4)) >= VERI_YILI, `okundu ${okundu}, VERI_YILI ${VERI_YILI}`);
});

test("alıntılar kaynak yılıyla aynı: yıl değişince rehber ve SSS yeni belgelerle elle doğrulanmalı", () => {
  for (const f of ["src/lib/rehber.ts", "src/app/sss/page.tsx"]) {
    const s = readFileSync(f, "utf8");
    assert.ok(s.includes(String(KAYNAK_YILI)), `${f}: KAYNAK_YILI ${KAYNAK_YILI} geçmiyor. README "Yeni yıl verisi geldiğinde" 5. adımı uygula`);
  }
});
