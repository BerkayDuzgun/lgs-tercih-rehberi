// JavaScript kapalıyken görünüm (Yenileme 21). Önce build.
// Her sayfa türünden bir örnek (out/ klasöründen kendiliğinden seçilir), 360 ve 1280 px, açık ve koyu tema:
// tek görünür h1, asıl içerik okunur (≥ 200 karakter), "yükleniyor" yazısı kalmaz, yatay taşma yok;
// veri sayfalarında tablo ya da liste ve "Kaynak" notu; etkileşimli araçlarda "JavaScript gerektirir" notu.
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { existsSync, readdirSync, statSync } from "node:fs";

const MODUL = process.env.PLAYWRIGHT_MODULLER ?? "C:/Users/BERKAY/AppData/Local/Temp/claude/s/555859312614/scratchpad/e2e/node_modules/";
const istek = createRequire(MODUL);
const { chromium } = istek(MODUL + "playwright-core");
const sun = istek(MODUL + "serve-handler");
const OUT = process.argv[2] ?? "out";
if (!existsSync(`${OUT}/index.html`)) { console.error(`${OUT}/index.html yok: önce npm run build`); process.exit(2); }
const DUS = existsSync(`${OUT}/data/programlar.json`);

// Araç sayfaları: içerikleri tarayıcıda kurulur, JS'siz bir not göstermeleri gerekir
const ARACLAR = new Set(DUS ? ["/", "/tercihlerim/", "/karsilastir/"] : ["/", "/tercihlerim/", "/karsilastir/", "/hesapla/"]);
// Veri sayfaları: tablo ya da liste ve kaynak notu gerekir (ilk yol parçası)
const VERI = new Set(DUS ? ["dal", "il", "program"] : ["il", "okul", "tur", "en-yuksek-taban-puanli-liseler", "takvim"]);
const ATLA = new Set(["cevrimdisi", "okullar", "_next", "data", "404", "_not-found"]);

// Her üst klasörden kökü ve ilk alt sayfayı al (alfabetik, belirlenimci)
const yollar = ["/"];
for (const a of readdirSync(OUT).sort()) {
  if (ATLA.has(a) || !statSync(`${OUT}/${a}`).isDirectory()) continue;
  if (existsSync(`${OUT}/${a}/index.html`)) yollar.push(`/${a}/`);
  const alt = readdirSync(`${OUT}/${a}`).sort().find((b) => existsSync(`${OUT}/${a}/${b}/index.html`));
  if (alt) {
    yollar.push(`/${a}/${alt}/`);
    const alt2 = readdirSync(`${OUT}/${a}/${alt}`).sort().find((c) => existsSync(`${OUT}/${a}/${alt}/${c}/index.html`));
    if (alt2) yollar.push(`/${a}/${alt}/${alt2}/`);
  }
}

const s = createServer((q, r) => sun(q, r, { public: OUT, trailingSlash: true }));
await new Promise((r) => s.listen(0, r));
const kok = `http://localhost:${s.address().port}`;
const b = await chromium.launch({ channel: "msedge" });
const hatalar = [];
let olcum = 0;
for (const tema of ["light", "dark"]) for (const w of [360, 1280]) {
  const ctx = await b.newContext({ javaScriptEnabled: false, viewport: { width: w, height: 900 }, colorScheme: tema, locale: "tr-TR" });
  const p = await ctx.newPage();
  for (const yol of yollar) {
    const yanit = await p.goto(kok + yol, { waitUntil: "load" });
    if (!yanit || yanit.status() >= 400) { hatalar.push(`${yol}: HTTP ${yanit?.status()}`); continue; }
    olcum++;
    const r = await p.evaluate((W) => {
      const gorunur = (e) => { const c = e.getBoundingClientRect(); const st = getComputedStyle(e); return c.width > 1 && c.height > 1 && st.visibility !== "hidden" && st.opacity !== "0"; };
      const main = document.querySelector("main") ?? document.body;
      const h1 = [...document.querySelectorAll("h1")].filter(gorunur);
      const metin = main.innerText.replace(/\s+/g, " ").trim();
      const yukleniyor = [...main.querySelectorAll("*")].filter((e) => gorunur(e) && [...e.childNodes].some((n) => n.nodeType === 3 && /yükleniyor|loading/i.test(n.textContent))).map((e) => e.textContent.trim().slice(0, 50));
      const tablo = [...main.querySelectorAll("table")].filter(gorunur).length;
      const liste = [...main.querySelectorAll("ol, ul")].filter((l) => gorunur(l) && l.querySelectorAll(":scope > li").length >= 3).length;
      const tasma = Math.max(document.documentElement.scrollWidth, innerWidth) - W;
      return { h1: h1.map((h) => h.innerText.trim()), uzunluk: metin.length, yukleniyor, tablo, liste, kaynak: /Kaynak/.test(metin), js: /JavaScript/.test(metin), tasma };
    }, w);
    const ad = `${w}px ${tema} ${yol}`;
    if (r.h1.length !== 1 || !r.h1[0]) hatalar.push(`${ad}: görünür h1 sayısı ${r.h1.length}`);
    if (r.uzunluk < 200) hatalar.push(`${ad}: asıl içerik çok kısa (${r.uzunluk} karakter)`);
    if (r.yukleniyor.length) hatalar.push(`${ad}: "yükleniyor" kaldı: ${r.yukleniyor[0]}`);
    if (r.tasma > 0) hatalar.push(`${ad}: yatay taşma ${r.tasma}px`);
    const tur = yol.split("/")[1];
    if (VERI.has(tur) && yol.split("/").length > 3) {
      if (!r.tablo && !r.liste) hatalar.push(`${ad}: veri tablosu ya da listesi görünmüyor`);
      if (!r.kaynak) hatalar.push(`${ad}: kaynak notu yok`);
    }
    if (ARACLAR.has(yol) && !r.js) hatalar.push(`${ad}: "JavaScript gerektirir" notu yok`);
  }
  await ctx.close();
}
await b.close(); s.close();
console.log(`JS'siz görünüm: ${yollar.length} sayfa türü örneği × 2 genişlik × 2 tema = ${olcum} ölçüm, ${hatalar.length} sorun`);
console.log("  örnekler: " + yollar.join(" "));
for (const h of [...new Set(hatalar)].slice(0, 60)) console.log("  " + h);
process.exit(hatalar.length ? 1 : 0);
