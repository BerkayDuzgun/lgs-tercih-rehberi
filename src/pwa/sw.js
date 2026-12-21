/* Lise Yolu hizmet çalışanı. Kaynak: src/pwa/sw.js; src/app/sw.js/route.ts derlemede sürüm damgalayıp /sw.js olarak yazar.
 * - Sayfalar: önce ağ (4 sn), olmazsa önbellek, o da yoksa /cevrimdisi/
 * - /_next/static: adı içerik özetli, önce önbellek
 * - Veri JSON'ları ve ikonlar: önbellekten hemen ver, arkada tazele
 * - Başka kökenler (reklam betiği dahil) hiç ele alınmaz ve önbelleğe girmez
 * skipWaiting yok: yeni sürüm, açık sekmeler kapanınca sessizce devreye girer; açık sayfanın dosyaları altından çekilmez. */
const SURUM = "__SURUM__";
const ONBELLEK = `lgs-${SURUM}`;
const KOK = new URL("./", self.location).pathname;
const KABUK = ["", "hesapla/", "tercihlerim/", "karsilastir/", "sss/", "cevrimdisi/"].map((p) => KOK + p);
const VERI = ["data/okullar.json"].map((p) => KOK + p);

/** Sayfayı ve HTML'de adı geçen bütün betik, stil ve yazı tiplerini saklar */
async function sayfaSakla(c, yol) {
  const r = await fetch(yol, { cache: "no-cache" });
  if (!r.ok) throw new Error(`${yol} ${r.status}`);
  const html = await r.clone().text();
  await c.put(yol, r);
  return html.match(/\/_next\/static\/[^"'\\\s)<>]+/g) ?? [];
}

self.addEventListener("install", (e) => e.waitUntil((async () => {
  const c = await caches.open(ONBELLEK);
  const dosyalar = new Set((await Promise.all(KABUK.map((y) => sayfaSakla(c, y)))).flat());
  await Promise.all([...dosyalar].map((d) => c.add(KOK.replace(/\/$/, "") + d).catch(() => {})));
  await Promise.all(VERI.map((d) => c.add(d).catch(() => {})));
})()));

self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const ad of await caches.keys()) if (ad.startsWith("lgs-") && ad !== ONBELLEK) await caches.delete(ad);
  await self.clients.claim();
})()));

const zamanli = (p, ms) => Promise.race([p, new Promise((_, red) => setTimeout(() => red(new Error("zaman aşımı")), ms))]);

async function sayfa(e, u) {
  const c = await caches.open(ONBELLEK);
  // Sorgu (?il=…) sayfanın HTML'ini değiştirmez: tek kopya yeter
  const ag = fetch(e.request).then((r) => { if (r.ok && !r.redirected) e.waitUntil(c.put(u.pathname, r.clone())); return r; });
  ag.catch(() => {});
  try { return await zamanli(ag, 4000); }
  catch {
    const s = await c.match(u.pathname);
    if (s) return s;
    // Yavaş ama çalışan ağda bekle; gerçekten bağlantı yoksa çevrimdışı sayfa
    return ag.catch(async () => (await c.match(`${KOK}cevrimdisi/`)) ?? Response.error());
  }
}
async function onceOnbellek(e) {
  const c = await caches.open(ONBELLEK), s = await c.match(e.request);
  if (s) return s;
  const r = await fetch(e.request);
  if (r.ok) e.waitUntil(c.put(e.request, r.clone()));
  return r;
}
async function hemenVerTazele(e) {
  const c = await caches.open(ONBELLEK), s = await c.match(e.request);
  const ag = fetch(e.request).then(async (r) => { if (r.ok) await c.put(e.request, r.clone()); return r; });
  if (!s) return ag;
  e.waitUntil(ag.catch(() => {}));
  return s;
}

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin || !u.pathname.startsWith(KOK)) return;
  if (e.request.mode === "navigate") e.respondWith(sayfa(e, u));
  else if (u.pathname.includes("/_next/static/")) e.respondWith(onceOnbellek(e));
  else if (u.pathname.startsWith(`${KOK}data/`) || /\.(svg|png|webmanifest)$/.test(u.pathname)) e.respondWith(hemenVerTazele(e));
});
