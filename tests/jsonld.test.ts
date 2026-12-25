// Yenileme 19: yapısal veri denetimi. Derleme çıktısındaki (out/) her HTML'in JSON-LD'si ayrıştırılır.
// Kurallar: geçerli JSON, @context schema.org, BreadcrumbList sırası ve son öğesi canonical, site içi
// adresler canonical ile aynı kökte ve çıktıda var, aggregateRating/review yok, FAQPage metni sayfada görünür,
// Event'te ad, tarih ve düzenleyen var. out/ yoksa atlanır: önce `npm run build`.
import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const OUT = process.env.JSONLD_OUT ?? "out";
type J = Record<string, unknown>;

const htmller = (k: string): string[] => readdirSync(k).flatMap((a) => {
  const y = join(k, a);
  return statSync(y).isDirectory() ? htmller(y) : a.endsWith(".html") ? [y] : [];
});

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const coz = (s: string) => s.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (m, e: string) =>
  e[0] === "#" ? String.fromCodePoint(e[1]!.toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e.toLowerCase()] ?? m);
const bosluk = (s: string) => s.replace(/[\s\u00a0]+/g, " ").trim();
/** Görünür metin: betik, stil ve yorumlar atılır, etiketler boşluk olur */
const gorunur = (html: string) => bosluk(coz((html.match(/<body[\s\S]*<\/body>/)?.[0] ?? html)
  .replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/g, " ").replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ")));

/** Adres çıktıda bir dosyaya karşılık geliyor mu (sonuç önbellekte: aynı adres yüzlerce sayfada geçer) */
const VAR_MI = new Map<string, boolean>();
function cikti(yol: string): boolean {
  const p = decodeURIComponent(yol.split(/[?#]/)[0]!);
  let v = VAR_MI.get(p);
  if (v === undefined) {
    const aday = p.endsWith("/") ? [join(OUT, p, "index.html")] : [join(OUT, p), join(OUT, `${p}.html`), join(OUT, p, "index.html")];
    VAR_MI.set(p, v = aday.some((d) => existsSync(d) && statSync(d).isFile()));
  }
  return v;
}

/** Nesne ağacındaki bütün düğümler, anahtarlarıyla */
function* dugumler(x: unknown, anahtar = ""): Generator<[string, unknown]> {
  yield [anahtar, x];
  if (Array.isArray(x)) for (const v of x) yield* dugumler(v, anahtar);
  else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) yield* dugumler(v, k);
}
const turu = (o: J) => ([] as unknown[]).concat(o["@type"] ?? []);

const VAR = existsSync(join(OUT, "index.html"));

test("JSON-LD: bütün derleme çıktısı", { skip: VAR ? false : "out/ yok: önce npm run build" }, () => {
  const hata: string[] = [];
  const sayac = { sayfa: 0, betik: 0, kirinti: 0, sss: 0, olay: 0 };
  for (const f of htmller(OUT)) {
    const html = readFileSync(f, "utf8");
    const betikler = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]!);
    if (!betikler.length) continue;
    sayac.sayfa++;
    const yer = f.replaceAll("\\", "/").slice(OUT.length);
    const h = (m: string) => hata.push(`${yer}: ${m}`);
    const canonical = coz(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? "");
    if (!canonical) { h("JSON-LD var ama canonical yok"); continue; }
    const kok = new URL(canonical).origin;
    if (!/^https:\/\//.test(kok) || /localhost|127\.0\.0\.1/.test(kok)) h(`canonical kökü yayın adresi değil: ${kok}`);
    let metin: string | null = null;

    for (const b of betikler) {
      sayac.betik++;
      let v: unknown;
      try { v = JSON.parse(b); } catch (e) { h(`geçersiz JSON: ${(e as Error).message}`); continue; }
      for (const o of ([] as unknown[]).concat(v) as J[]) {
        if (o["@context"] !== "https://schema.org") h(`@context ${JSON.stringify(o["@context"])}`);
      }
      for (const [k, d] of dugumler(v)) {
        if (k === "aggregateRating" || k === "review" || k === "reviews" || k === "reviewRating") h(`yasak alan: ${k}`);
        if (typeof d === "string" && /^https?:\/\//.test(d) && k !== "urlTemplate") {
          const u = new URL(d);
          if (/localhost|127\.0\.0\.1/.test(u.host)) h(`yerel adres: ${d}`);
          else if (u.origin === kok && !cikti(u.pathname)) h(`çıktıda olmayan site içi adres (${k}): ${d}`);
          else if (u.origin !== kok && u.host.replace(/^www\./, "") === new URL(kok).host.replace(/^www\./, "")) h(`kök farklı (${k}): ${d}`);
        }
        if (!d || typeof d !== "object" || Array.isArray(d)) continue;
        const o = d as J, t = turu(o);
        if (typeof o.mainEntityOfPage === "string" && o.mainEntityOfPage !== canonical) h(`mainEntityOfPage ${o.mainEntityOfPage} ≠ canonical ${canonical}`);
        if (t.some((x) => ["WebPage", "Article", "Dataset", "CollectionPage"].includes(String(x))) && typeof o.url === "string" && o.url !== canonical) h(`${t} url ${o.url} ≠ canonical`);
        if (t.includes("WebSite") && o.url !== `${kok}/`) h(`WebSite url ${String(o.url)} ≠ ${kok}/`);
        if (t.includes("BreadcrumbList")) {
          sayac.kirinti++;
          const l = (o.itemListElement ?? []) as J[];
          if (!l.length) h("BreadcrumbList boş");
          l.forEach((e, i) => {
            if (e.position !== i + 1) h(`BreadcrumbList ${i + 1}. öğenin position'ı ${String(e.position)}`);
            if (typeof e.name !== "string" || !e.name.trim()) h(`BreadcrumbList ${i + 1}. öğe adsız`);
          });
          if (l.length && l[0]!.item !== `${kok}/`) h(`BreadcrumbList ilk öğe ${String(l[0]!.item)} ≠ ${kok}/`);
          if (l.length && l.at(-1)!.item !== canonical) h(`BreadcrumbList son öğe ${String(l.at(-1)!.item)} ≠ canonical ${canonical}`);
        }
        if (t.includes("FAQPage")) {
          sayac.sss++;
          metin ??= gorunur(html);
          const sorular = (o.mainEntity ?? []) as J[];
          if (!sorular.length) h("FAQPage sorusuz");
          for (const q of sorular) {
            const ad = bosluk(String(q.name ?? "")), yanit = bosluk(String((q.acceptedAnswer as J | undefined)?.text ?? ""));
            if (!ad || !metin.includes(ad)) h(`FAQ sorusu sayfada yok: ${ad.slice(0, 60)}`);
            if (!yanit || !metin.includes(yanit)) h(`FAQ yanıtı sayfadakiyle aynı değil: ${ad.slice(0, 60)}`);
          }
        }
        if (t.includes("Event")) {
          sayac.olay++;
          if (typeof o.name !== "string" || !o.name) h("Event adsız");
          if (typeof o.startDate !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(o.startDate)) h(`Event startDate ${String(o.startDate)}`);
          if (!o.organizer || typeof (o.organizer as J).name !== "string") h("Event düzenleyensiz");
        }
      }
    }
  }
  console.log(`JSON-LD: ${sayac.sayfa} sayfa, ${sayac.betik} betik, ${sayac.kirinti} BreadcrumbList, ${sayac.sss} FAQPage, ${sayac.olay} Event; ${hata.length} hata`);
  assert.deepEqual(hata.slice(0, 40), [], `${hata.length} hata`);
  assert.ok(sayac.sayfa > 0);
});
