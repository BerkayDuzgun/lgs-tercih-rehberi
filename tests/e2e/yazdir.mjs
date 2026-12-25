// Tercih listesi: yazdırma ve paylaşım bağlantısı denetimi (Yenileme 20). Önce build.
// Yazdırma (açık ve koyu tema): başlık, menü, alt menü, reklam, çerez bandı ve düğmeler kâğıtta yok; site adı, tarih,
// kaynak ve "kesin değil" notu var; yazılar beyaz kâğıtta okunur (≥4,5:1); A4 dikey içerik genişliğine sığar.
// Paylaşım: bağlantı yalnız adreste taşınır (ağa istek yok); açılınca kişinin kendi listesi sorulmadan değişmez.
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";

const MODUL = process.env.PLAYWRIGHT_MODULLER ?? "C:/Users/BERKAY/AppData/Local/Temp/claude/s/555859312614/scratchpad/e2e/node_modules/";
const istek = createRequire(MODUL);
const { chromium } = istek(MODUL + "playwright-core");
const sun = istek(MODUL + "serve-handler");
const OUT = process.argv[2] ?? "out";
if (!existsSync(`${OUT}/index.html`)) { console.error(`${OUT}/index.html yok: önce npm run build`); process.exit(2); }

const DUS = existsSync(`${OUT}/data/programlar.json`);
const ONEK = DUS ? "dus" : "lgs";
const tum = DUS ? JSON.parse(readFileSync(`${OUT}/data/programlar.json`, "utf8")).programlar.map((p) => p.s)
  : JSON.parse(readFileSync(`${OUT}/data/okullar.json`, "utf8")).programlar.map((p) => p.id);
const SINIR = DUS ? 30 : 10;
const liste = tum.slice(0, SINIR), baska = tum.slice(SINIR, SINIR + 3);
const KESIN = /kesin değil/i, KAYNAK = /Kaynak( belge)?:/, TARIH = /\b\d{1,2} (Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık) 20\d\d\b/;
const SITE_AD = DUS ? "Diş Uzman Yolu" : "Lise Yolu";

const s = createServer((q, r) => sun(q, r, { public: OUT, trailingSlash: true }));
await new Promise((r) => s.listen(0, r));
const kok = `http://localhost:${s.address().port}`;
const b = await chromium.launch({ channel: "msedge" });
const hatalar = [];
const hata = (x) => hatalar.push(x);

for (const tema of ["light", "dark"]) {
  // A4 dikey, 14 mm kenar: 182 mm ≈ 688 CSS px içerik genişliği
  const ctx = await b.newContext({ viewport: { width: 688, height: 1000 }, colorScheme: tema, locale: "tr-TR", timezoneId: "Europe/Istanbul" });
  await ctx.addInitScript(([o, l]) => { if (!sessionStorage.getItem("hazir")) { localStorage.setItem(`${o}:cerez`, '"gerekli"'); localStorage.setItem(`${o}:liste`, JSON.stringify(l)); sessionStorage.setItem("hazir", "1"); } }, [ONEK, liste]);
  const p = await ctx.newPage();
  await p.goto(kok + "/tercihlerim/", { waitUntil: "networkidle" });
  await p.waitForFunction((n) => document.querySelectorAll("main ol > li, main table tr").length >= n, liste.length, { timeout: 15000 });
  await p.emulateMedia({ media: "print", colorScheme: tema });
  const r = await p.evaluate(() => {
    const gorunur = (e) => { const c = e.getBoundingClientRect(); return c.width > 1 && c.height > 1 && getComputedStyle(e).visibility !== "hidden"; };
    const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const [R, G, B] = m.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * R + 0.7152 * G + 0.0722 * B; };
    const sorun = [];
    for (const [ad, sec] of [["başlık", "body > div header, header"], ["menü", "nav"], ["düğme", "main button"], ["reklam", "[data-reklam], ins, .reklam, [data-testid^=reklam]"], ["çerez bandı", "[data-testid=cerez], [aria-label*=Çerez], [aria-labelledby*=cerez]"], ["alt bilgi", "footer"]])
      for (const e of document.querySelectorAll(sec)) if (gorunur(e)) { sorun.push(`kâğıtta görünüyor: ${ad} (${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 30)})`); break; }
    const metin = [...document.querySelectorAll("body *")].filter((e) => gorunur(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
    let soluk = 0;
    for (const e of metin) { const L = lum(getComputedStyle(e).color); if ((1.05) / (L + 0.05) < 4.5) { soluk++; if (soluk <= 3) sorun.push(`soluk yazı: "${e.textContent.trim().slice(0, 30)}" ${getComputedStyle(e).color}`); } }
    const yazi = [...document.querySelectorAll(".yalniz-yazdir")].filter(gorunur).map((e) => e.innerText).join("\n");
    const logo = [...document.querySelectorAll(".yalniz-yazdir svg, .yalniz-yazdir img, .yalniz-yazdir [aria-label]")].filter(gorunur).map((e) => e.getAttribute("aria-label") || e.getAttribute("alt") || e.textContent).join(" ");
    return { sorun, yazi: yazi + "\n" + logo, tasma: document.documentElement.scrollWidth - innerWidth, metin: metin.length };
  });
  for (const x of r.sorun) hata(`${tema}: ${x}`);
  if (r.tasma > 0) hata(`${tema}: A4 genişliğine sığmıyor (+${r.tasma}px)`);
  if (!r.yazi.includes(SITE_AD)) hata(`${tema}: kâğıtta site adı yok`);
  for (const [ad, re] of [["tarih", TARIH], ["kaynak", KAYNAK], ["kesin değil notu", KESIN]]) if (!re.test(r.yazi)) hata(`${tema}: kâğıtta ${ad} yok`);
  const pdf = await p.pdf({ format: "A4", printBackground: false });
  const sayfa = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
  console.log(`${tema}: ${liste.length} öğe, ${r.metin} yazı öğesi, PDF ${sayfa} sayfa A4, ${Math.round(pdf.length / 1024)} KB`);
  await ctx.close();
}

// Paylaşım: önce kendi listesi olan kişi, bağlantıyı açar
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: "tr-TR" });
  await ctx.addInitScript(([o, l]) => { if (!sessionStorage.getItem("hazir")) { localStorage.setItem(`${o}:cerez`, '"gerekli"'); localStorage.setItem(`${o}:liste`, JSON.stringify(l)); sessionStorage.setItem("hazir", "1"); } }, [ONEK, baska]);
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: kok });
  // İşletim sisteminin paylaşım penceresi açılmasın: siteler panoya kopyalamaya düşer
  await ctx.addInitScript(() => { try { Object.defineProperty(Navigator.prototype, "share", { value: undefined, configurable: true }); } catch {} });
  const p = await ctx.newPage();
  const disIstek = [];
  p.on("request", (q) => { if (!q.url().startsWith(kok) && !q.url().startsWith("data:")) disIstek.push(q.url()); });
  // Bağlantıyı sitenin kendisi üretsin: listeyi kur, paylaş düğmesine bas, panodan oku
  await p.goto(kok + "/tercihlerim/", { waitUntil: "networkidle" });
  await p.evaluate(([o, l]) => localStorage.setItem(`${o}:liste`, JSON.stringify(l)), [ONEK, liste]);
  await p.reload({ waitUntil: "networkidle" });
  const dugme = p.getByRole("button", { name: DUS ? /Listeyi paylaş/ : /^Kopyala$/ });
  await dugme.click();
  await p.waitForTimeout(400);
  const pano = await p.evaluate(() => navigator.clipboard.readText().catch(() => ""));
  const adres = (pano.match(/https?:\/\/\S+\/tercihlerim\/\?\S+/) || [""])[0];
  const yol = adres.replace(/^https?:\/\/[^/]+/, "");
  const sorgu = yol.split("?")[1] ?? "";
  console.log(`paylaşım bağlantısı: ${yol.length} karakter (${liste.length} öğe), sorgu ${sorgu.slice(0, 40)}…`);
  if (!yol.startsWith("/tercihlerim/?")) { hata(`paylaşım bağlantısı okunamadı: ${pano.slice(0, 80)}`); await b.close(); s.close(); for (const h of hatalar) console.log("  " + h); process.exit(1); }
  if (yol.length > 400) hata(`paylaşım bağlantısı uzun: ${yol.length}`);
  // Kendi listesi "baska" olan kişi bağlantıyı açar
  await p.evaluate(([o, l]) => localStorage.setItem(`${o}:liste`, JSON.stringify(l)), [ONEK, baska]);
  await p.goto(kok + yol, { waitUntil: "networkidle" });
  const oku = () => p.evaluate((o) => JSON.parse(localStorage.getItem(`${o}:liste`) || "[]"), ONEK);
  await p.waitForTimeout(600);
  if (JSON.stringify(await oku()) !== JSON.stringify(baska)) hata("paylaşım açılınca kendi liste sorulmadan değişti");
  const al = p.getByRole("button", { name: /listem olarak kaydet|taslağım yap|listemi bununla değiştir/i }).first();
  if (!(await al.count())) hata("paylaşılan listeyi alma düğmesi bulunamadı");
  else {
    p.once("dialog", (d) => d.dismiss());
    await al.click(); await p.waitForTimeout(300);
    if (JSON.stringify(await oku()) !== JSON.stringify(baska)) hata("onay reddedilince liste değişti");
    p.once("dialog", (d) => d.accept());
    await al.click(); await p.waitForTimeout(300);
    if (JSON.stringify(await oku()) !== JSON.stringify(liste)) hata(`onaydan sonra liste paylaşılanla aynı değil: ${JSON.stringify(await oku()).slice(0, 80)}`);
  }
  if (disIstek.length) hata(`dışarıya istek: ${disIstek.slice(0, 3).join(", ")}`);
  await ctx.close();
}
await b.close(); s.close();
console.log(`yazdırma ve paylaşım: ${hatalar.length} sorun`);
for (const h of hatalar) console.log("  " + h);
process.exit(hatalar.length ? 1 : 0);
