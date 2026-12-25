// Başlık, menü, alt menü ve alt bilgi denetimi (Yenileme 20). Önce `npm run build`, sonra `npm run test:baslik`.
// Genişlikler 320–1280, açık ve koyu tema. Her menü/alt bilgi öğesi tek satır (kelime içinde kırılma yok),
// logo kesilmez, dokunma hedefi ≥44 px, yatay taşma 0. Tarayıcı: Edge (playwright-core, msedge kanalı).
// playwright-core ve serve-handler depoda bağımlılık değildir: PLAYWRIGHT_MODULLER ile klasörlerini ver
// (varsayılan: çalışma alanının ortak e2e klasörü).
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { existsSync } from "node:fs";

const MODUL = process.env.PLAYWRIGHT_MODULLER ?? "C:/Users/BERKAY/AppData/Local/Temp/claude/s/555859312614/scratchpad/e2e/node_modules/";
const istek = createRequire(MODUL);
const { chromium } = istek(MODUL + "playwright-core");
const sun = istek(MODUL + "serve-handler");

const OUT = process.argv[2] ?? "out";
if (!existsSync(`${OUT}/index.html`)) { console.error(`${OUT}/index.html yok: önce npm run build`); process.exit(2); }
const GENISLIK = [320, 360, 400, 430, 480, 600, 768, 1024, 1280];
const SAYFALAR = ["/", "/tercihlerim/", "/rehber/"];
const ONEK = process.env.DEPO_ONEK ?? (process.cwd().includes("dus-") ? "dus" : "lgs");

const s = createServer((q, r) => sun(q, r, { public: OUT, trailingSlash: true }));
await new Promise((r) => s.listen(0, r));
const kok = `http://localhost:${s.address().port}`;
const b = await chromium.launch({ channel: "msedge" });
const hatalar = [];
let olcum = 0;
for (const tema of ["light", "dark"]) for (const w of GENISLIK) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: tema, isMobile: w < 768, hasTouch: w < 768, locale: "tr-TR" });
  // Rozetli hâl de denensin: listede birkaç öğe; çerez bandı kapalı
  await ctx.addInitScript((o) => { localStorage.setItem(`${o}:cerez`, '"gerekli"'); localStorage.setItem(`${o}:liste`, JSON.stringify(["x1", "x2", "x3"])); localStorage.setItem(`${o}:kiyas`, JSON.stringify(["x1", "x2"])); }, ONEK);
  const p = await ctx.newPage();
  for (const yol of SAYFALAR) {
    await p.goto(kok + yol, { waitUntil: "networkidle" });
    const r = await p.evaluate((W) => {
      const sorun = [];
      const gorunur = (e) => { const c = e.getBoundingClientRect(); const st = getComputedStyle(e); return c.width > 0 && c.height > 0 && st.visibility !== "hidden" && !e.closest("[hidden],.sr-only"); };
      const ad = (e) => (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40);
      /** Öğenin akıştaki metin satırı sayısı (mutlak konumlu rozet ve ekran okuyucu metni sayılmaz) */
      const satir = (e) => {
        const ust = [];
        const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        for (let n = tw.nextNode(); n; n = tw.nextNode()) {
          if (!n.textContent.trim()) continue;
          let a = n.parentElement, atla = false;
          while (a && a !== e.parentElement) { const st = getComputedStyle(a); if (st.position === "absolute" || st.position === "fixed" || st.display === "none") { atla = true; break; } a = a.parentElement; }
          if (atla) continue;
          const rg = document.createRange(); rg.selectNodeContents(n);
          for (const c of rg.getClientRects()) if (c.width > 1) ust.push(Math.round(c.top));
        }
        const s = [...new Set(ust)].sort((x, y) => x - y);
        return s.filter((t, i) => i === 0 || t - s[i - 1] > 4).length;
      };
      const kapsam = [...document.querySelectorAll("header, body > div nav, footer")];
      const ogeler = [...new Set(kapsam.flatMap((k) => [...k.querySelectorAll("a, button")]))].filter(gorunur);
      for (const e of ogeler) {
        const n = satir(e);
        if (n > 1) sorun.push(`satır ${n}: ${ad(e)}`);
        const c = e.getBoundingClientRect();
        if (c.height < 44 || c.width < 44) sorun.push(`hedef ${Math.round(c.width)}x${Math.round(c.height)}: ${ad(e)}`);
      }
      // Logo: başlıktaki ilk bağlantı; görünür parçaları başlık ve ekran içinde, taşıyıcısınca kırpılmıyor
      const logo = document.querySelector("header a");
      if (!logo) sorun.push("başlıkta logo bağlantısı yok");
      else {
        const parca = [...logo.querySelectorAll("svg, img, span, b")].filter(gorunur);
        if (!parca.length) sorun.push("logo görünmüyor");
        for (const x of parca) {
          const c = x.getBoundingClientRect();
          if (c.left < -0.5 || c.right > W + 0.5) sorun.push(`logo ekran dışında: ${Math.round(c.left)}–${Math.round(c.right)}`);
          for (let a = x.parentElement; a && a !== document.body; a = a.parentElement) {
            const st = getComputedStyle(a);
            if (/(hidden|clip)/.test(st.overflowX + st.overflowY)) { const k = a.getBoundingClientRect(); if (c.left < k.left - 0.5 || c.right > k.right + 0.5 || c.top < k.top - 0.5 || c.bottom > k.bottom + 0.5) { sorun.push(`logo kırpılıyor (${x.tagName})`); break; } }
          }
          if (x.tagName !== "svg" && x.tagName !== "IMG" && x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== "inline") sorun.push("logo yazısı sığmıyor");
        }
        if (satir(logo) > 1) sorun.push(`logo yazısı ${satir(logo)} satır`);
      }
      const tasma = Math.max(document.documentElement.scrollWidth, innerWidth) - W;
      if (tasma > 0) sorun.push(`yatay taşma ${tasma}px`);
      return { sorun: [...new Set(sorun)], n: ogeler.length };
    }, w);
    olcum += r.n;
    for (const x of r.sorun) hatalar.push(`${w}px ${tema} ${yol}: ${x}`);
  }
  await ctx.close();
}
await b.close(); s.close();
console.log(`başlık denetimi: ${GENISLIK.length} genişlik × 2 tema × ${SAYFALAR.length} sayfa, ${olcum} öğe ölçümü, ${hatalar.length} sorun`);
for (const h of hatalar.slice(0, 60)) console.log("  " + h);
process.exit(hatalar.length ? 1 : 0);
