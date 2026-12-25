// Yalnız klavye ile uçtan uca akış (Yenileme 21). Önce build.
// Akış: ara → süz → ayrıntı aç (LGS: pencere; DUS: program sayfası) → listeye ekle (3) → listeyi sırala → yazdır.
// Yalnız Tab, Shift+Tab, Enter, Boşluk, Esc ve yazı yazma kullanılır; fare yok.
// Her odakta görünür odak halkası; odak tuzağı yok (sayfa sonuna varılır); pencere açılınca odak içeride,
// kapanınca açan düğmede; sıralama düğmelerinin aria etiketi var; sonuç sayısı aria-live ile duyurulur.
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { existsSync } from "node:fs";

const MODUL = process.env.PLAYWRIGHT_MODULLER ?? "C:/Users/BERKAY/AppData/Local/Temp/claude/s/555859312614/scratchpad/e2e/node_modules/";
const istek = createRequire(MODUL);
const { chromium } = istek(MODUL + "playwright-core");
const sun = istek(MODUL + "serve-handler");
const OUT = process.argv[2] ?? "out";
if (!existsSync(`${OUT}/index.html`)) { console.error(`${OUT}/index.html yok: önce npm run build`); process.exit(2); }
const DUS = existsSync(`${OUT}/data/programlar.json`);
const ONEK = DUS ? "dus" : "lgs";

const s = createServer((q, r) => sun(q, r, { public: OUT, trailingSlash: true }));
await new Promise((r) => s.listen(0, r));
const kok = `http://localhost:${s.address().port}`;
const b = await chromium.launch({ channel: "msedge" });
const hatalar = [], adimlar = [];
const hata = (x) => { hatalar.push(x); console.log("  ✗ " + x); };
const adim = (x) => { adimlar.push(x); };

// Odaktaki öğe: ad, rol bilgisi ve görünür halka
const odak = (p) => p.evaluate(() => {
  const e = document.activeElement;
  if (!e || e === document.body) return null;
  const gorunur = (st) => (st.outlineStyle !== "none" && parseFloat(st.outlineWidth) >= 1 && !/rgba\(\d+, \d+, \d+, 0\)/.test(st.outlineColor)) || (st.boxShadow && st.boxShadow !== "none");
  let halka = gorunur(getComputedStyle(e)) || gorunur(getComputedStyle(e, "::after")) || gorunur(getComputedStyle(e, "::before"));
  for (let a = e.parentElement, i = 0; !halka && a && i < 3; a = a.parentElement, i++) if (a.matches(":focus-within") && gorunur(getComputedStyle(a))) halka = true;
  const c = e.getBoundingClientRect();
  return {
    ad: (e.getAttribute("aria-label") || e.innerText || e.getAttribute("placeholder") || e.id || e.tagName).trim().replace(/\s+/g, " ").slice(0, 60),
    etiket: e.tagName, tip: e.getAttribute("type"), halka, gorunur: c.width > 0 && c.height > 0,
    pencerede: !!e.closest("dialog[open]"), altBilgi: !!e.closest("footer"),
  };
});

/** Tab'a basarak koşulu sağlayan öğeye gider; her adımda halkayı denetler */
const halkasiz = new Set();
async function git(p, kosul, aciklama, en = 250, geri = false) {
  for (let i = 0; i < en; i++) {
    await p.keyboard.press(geri ? "Shift+Tab" : "Tab");
    const o = await odak(p);
    if (!o) continue;
    if (o.gorunur && !o.halka) halkasiz.add(`${o.etiket} "${o.ad}"`);
    if (kosul(o)) return o;
  }
  hata(`odak bulunamadı: ${aciklama}`);
  return null;
}
const yaz = async (p, metin) => { for (const h of metin) await p.keyboard.type(h, { delay: 15 }); };
const liste = (p) => p.evaluate((o) => JSON.parse(localStorage.getItem(`${o}:liste`) || "[]"), ONEK);

for (const w of [1280, 390]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, isMobile: w < 768, hasTouch: false, locale: "tr-TR" });
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem("ilk")) { localStorage.clear(); localStorage.setItem(`${o}:cerez`, '"gerekli"'); sessionStorage.setItem("ilk", "1"); } window.print = () => { window.__yazdirildi = (window.__yazdirildi ?? 0) + 1; }; }, ONEK);
  const p = await ctx.newPage();
  const etiket = `${w}px`;
  await p.goto(kok + "/", { waitUntil: "networkidle" });

  // 0. Odak tuzağı yok: ana sayfada Tab ile alt bilgiye varılır
  {
    const o = await git(p, (x) => x.altBilgi, "ana sayfada alt bilgiye Tab ile varmak", 400);
    if (o) adim(`${etiket} tuzak yok: alt bilgiye varıldı`);
    await p.goto(kok + "/", { waitUntil: "networkidle" });
  }
  // Sonuç sayısı canlı bölge
  const canli = await p.evaluate((dus) => { const e = dus ? document.querySelector('[data-testid="sonuc-sayisi"]') : document.getElementById("ozet-baslik"); return e ? { live: e.getAttribute("aria-live") ?? e.closest("[aria-live]")?.getAttribute("aria-live"), metin: e.textContent.trim() } : null; }, DUS);
  if (!canli?.live) hata(`${etiket} sonuç sayısı aria-live değil`);
  const sayi = () => p.evaluate((dus) => (dus ? document.querySelector('[data-testid="sonuc-sayisi"]') : document.getElementById("ozet-baslik"))?.textContent.trim(), DUS);

  if (DUS) {
    // 1. ara: arama kutusu
    if (await git(p, (o) => o.etiket === "INPUT" && o.tip === "search", "arama kutusu")) { await yaz(p, "ankara"); await p.waitForTimeout(500); adim(`${etiket} ara: ${await sayi()}`); }
    // 2. süz: dal seçimi (klavyeyle seçenek değiştir)
    if (await git(p, (o) => o.etiket === "SELECT" && /dal|ara-dal/i.test(o.ad), "dal seçimi")) {
      const once = await sayi();
      await p.keyboard.press("ArrowDown"); await p.waitForTimeout(400);
      if ((await p.evaluate(() => document.getElementById("ara-dal").value)) === "") { await p.keyboard.press("Alt+ArrowDown"); await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter"); await p.waitForTimeout(400); }
      const sonra = await sayi();
      if (once === sonra) hata(`${etiket} süzgeç sonucu değiştirmedi (${sonra})`); else adim(`${etiket} süz: ${sonra}`);
    }
    // 3. listeye ekle: ilk üç kartın "Listeye ekle" düğmesi
    for (let k = 0; k < 3; k++) {
      const o = await git(p, (x) => x.etiket === "BUTTON" && /^Listeye ekle$/.test(x.ad), `${k + 1}. Listeye ekle`);
      if (o) { await p.keyboard.press("Enter"); await p.waitForTimeout(150); }
    }
    const l = await liste(p);
    if (l.length !== 3) hata(`${etiket} klavyeyle 3 program eklenmedi (${l.length})`); else adim(`${etiket} listeye ekle: 3`);
    // 4. ayrıntı aç: ilk kartın program bağlantısı (Shift+Tab ile geri)
    await p.keyboard.press("Escape");
    const bag = await git(p, (x) => x.etiket === "A" && !x.altBilgi && x.ad.length > 10 && !/Tercih|Rehber|Karşılaştır|Ara|Hakkında/.test(x.ad), "program bağlantısı", 60, true);
    if (bag) {
      await Promise.all([p.waitForURL(/\/program\//, { timeout: 10000 }).catch(() => {}), p.keyboard.press("Enter")]);
      if (!/\/program\//.test(p.url())) hata(`${etiket} Enter program sayfasını açmadı`); else adim(`${etiket} ayrıntı: ${new URL(p.url()).pathname}`);
    }
    await p.goto(kok + "/tercihlerim/", { waitUntil: "networkidle" });
  } else {
    // 1. ara
    if (await git(p, (o) => o.etiket === "INPUT" && o.tip === "search", "arama kutusu")) { await yaz(p, "ankara"); await p.waitForTimeout(700); adim(`${etiket} ara: ${await sayi()}`); }
    // 2. süz: masaüstünde yan panel, mobilde Süzgeçler penceresi
    if (w >= 768) {
      const once = await sayi();
      if (await git(p, (o) => o.etiket === "BUTTON" && /^Fen/.test(o.ad), "tür süzgeci (Fen)")) { await p.keyboard.press("Enter"); await p.waitForTimeout(500); }
      const sonra = await sayi();
      if (once === sonra) hata(`${etiket} süzgeç sonucu değiştirmedi`); else adim(`${etiket} süz: ${sonra}`);
    } else {
      const acan = await git(p, (o) => o.etiket === "BUTTON" && /^Süzgeçler/.test(o.ad), "Süzgeçler düğmesi");
      if (acan) {
        await p.keyboard.press("Enter"); await p.waitForTimeout(300);
        const ic = await odak(p);
        if (!ic?.pencerede) hata(`${etiket} süzgeç penceresi açılınca odak içeride değil (${ic?.ad})`);
        const once = await sayi();
        if (await git(p, (o) => o.pencerede && o.etiket === "BUTTON" && /^Fen/.test(o.ad), "pencerede Fen", 80)) { await p.keyboard.press("Enter"); await p.waitForTimeout(400); }
        await p.keyboard.press("Escape"); await p.waitForTimeout(300);
        const geri = await odak(p);
        if (!geri || !/^Süzgeçler/.test(geri.ad)) hata(`${etiket} süzgeç penceresi kapanınca odak açan düğmeye dönmedi (${geri?.ad})`);
        const sonra = await sayi();
        if (once === sonra) hata(`${etiket} süzgeç sonucu değiştirmedi`); else adim(`${etiket} süz (pencere): ${sonra}`);
      }
    }
    // 3. ayrıntı aç: okul kartının başlık düğmesi → pencere
    const kart = await git(p, (o) => o.etiket === "BUTTON" && /Lisesi/.test(o.ad) && !/listeye|listede|çıkar/i.test(o.ad), "okul kartı başlığı");
    if (kart) {
      await p.keyboard.press("Enter"); await p.waitForTimeout(500);
      const ic = await odak(p);
      if (!ic?.pencerede) hata(`${etiket} ayrıntı penceresi açılınca odak içeride değil (${ic?.ad})`); else adim(`${etiket} ayrıntı açıldı, odak: ${ic.ad}`);
      // Tuzak: Tab pencerenin dışına çıkmamalı (modal), Esc ile çıkılır
      for (let i = 0; i < 25; i++) { await p.keyboard.press("Tab"); const o = await odak(p); if (o && !o.pencerede) { hata(`${etiket} modal pencereden Tab ile dışarı çıkıldı (${o.ad})`); break; } if (o && o.gorunur && !o.halka) halkasiz.add(`${o.etiket} "${o.ad}"`); }
      await p.keyboard.press("Escape"); await p.waitForTimeout(400);
      const geri = await odak(p);
      if (!geri || geri.ad !== kart.ad) hata(`${etiket} ayrıntı kapanınca odak karta dönmedi (${geri?.ad})`); else adim(`${etiket} kapanınca odak karta döndü`);
    }
    // 4. listeye ekle: üç okul
    for (let k = 0; k < 3; k++) {
      const o = await git(p, (x) => x.etiket === "BUTTON" && /(: listeye ekle|^Listeye ekle)$/.test(x.ad), `${k + 1}. listeye ekle`);
      if (o) { await p.keyboard.press("Enter"); await p.waitForTimeout(150); }
    }
    const l = await liste(p);
    if (l.length !== 3) hata(`${etiket} klavyeyle 3 okul eklenmedi (${l.length})`); else adim(`${etiket} listeye ekle: 3`);
    await p.goto(kok + "/tercihlerim/", { waitUntil: "networkidle" });
  }

  // 5. sırala: 2. tercihi yukarı taşı
  await p.waitForTimeout(800);
  const etiketler = await p.evaluate(() => [...document.querySelectorAll("main button")].filter((x) => x.querySelector("svg") && !x.innerText.trim()).map((x) => x.getAttribute("aria-label")));
  if (etiketler.some((x) => !x)) hata(`${etiket} metinsiz düğmede aria etiketi yok (${etiketler.filter((x) => !x).length})`);
  const once = await liste(p);
  const tasi = await git(p, (o) => o.etiket === "BUTTON" && /^2\. tercihi yukarı taşı$/.test(o.ad), "2. tercihi yukarı taşı");
  if (tasi) {
    await p.keyboard.press("Enter"); await p.waitForTimeout(300);
    const sonra = await liste(p);
    if (!(once.length === 3 && sonra[0] === once[1] && sonra[1] === once[0])) hata(`${etiket} sıralama değişmedi`); else adim(`${etiket} sırala: 2. ↔ 1.`);
    const o = await odak(p);
    if (!o) hata(`${etiket} taşıdıktan sonra odak kayboldu`); else adim(`${etiket} taşıdıktan sonra odak: ${o.ad}`);
  }
  // 6. yazdır
  const yazdir = await git(p, (o) => o.etiket === "BUTTON" && /Yazdır/.test(o.ad), "Yazdır düğmesi");
  if (yazdir) {
    await p.keyboard.press("Enter"); await p.waitForTimeout(200);
    if (!(await p.evaluate(() => window.__yazdirildi))) hata(`${etiket} Yazdır klavyeyle çalışmadı`); else adim(`${etiket} yazdır`);
  }
  await ctx.close();
}
await b.close(); s.close();
for (const x of halkasiz) hata(`odak halkası görünmüyor: ${x}`);
console.log(`klavye akışı: ${adimlar.length} adım tamam, ${hatalar.length} sorun`);
for (const a of adimlar) console.log("  ✓ " + a);
process.exit(hatalar.length ? 1 : 0);
