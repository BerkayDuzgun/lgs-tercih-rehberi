"use client";
import { BookOpen, Columns3, ListOrdered, Search, type LucideIcon, Calculator } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { CerezBandi } from "@/components/CerezBandi";
import { REKLAM_ACIK } from "@/lib/site";
import { useKiyas, useListe, yaz } from "@/lib/store";
import { TAKVIM } from "@/lib/takvim";

/** Sondaki eğik çizgiyi atar ("/sss/" → "/sss", "/" → "/") */
const yol = (p: string | null) => (p && p !== "/" ? p.replace(/\/+$/, "") || "/" : "/");

const YASAL = [
  { href: "/il/", ad: "İllere göre taban puanları" },
  { href: "/tur/", ad: "Okul türlerine göre" },
  { href: "/en-yuksek-taban-puanli-liseler/", ad: "En yüksek tabanlı 100 lise" },
  { href: "/takvim/", ad: `${TAKVIM.yil} LGS takvimi` },
  { href: "/hakkinda/", ad: "Hakkında" },
  { href: "/sss/", ad: "SSS" },
  { href: "/iletisim/", ad: "İletişim" },
  { href: "/gizlilik-politikasi/", ad: "Gizlilik politikası" },
  { href: "/cerez-politikasi/", ad: "Çerez politikası" },
  { href: "/kullanim-kosullari/", ad: "Kullanım koşulları" },
];

/** Marka bandı her iki temada aynı koyu çam; odak halkası bant üzerinde beyaz */
const BANT_ODAK = "focus-visible:outline-white";

const Rozet = ({ sayi, ust }: { sayi: number; ust?: boolean }) =>
  sayi > 0 ? <span aria-hidden="true" data-n={sayi} className={`rozet after:content-[attr(data-n)]${ust ? " rozet-ust" : ""}`} /> : null;

/** Bant üzerindeki rozet: sabit çam zemin üzerinde beyaz kapsül, çam rakam (her iki temada aynı) */
const BantRozet = ({ sayi }: { sayi: number }) =>
  sayi > 0 ? (
    <span aria-hidden="true" data-n={sayi} className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber px-1.5 font-mono text-xs leading-none font-semibold text-[#1f2422] tabular-nums after:content-[attr(data-n)]" />
  ) : null;

/**
 * Ekran okuyucu için sayı eki: görünen ad + ", 3 okul". aria-label kullanılmaz; erişilebilir ad görünen yazıyla başlar (WCAG 2.5.3).
 * Rozetteki rakam CSS ile çizilir, metin düğümü değildir.
 */
const SayiEki = ({ n }: { n: number }) => (n > 0 ? <span className="sr-only">, {n} okul</span> : null);

/**
 * Sayfa başlık bandı: marka bandının hemen altında, aynı çam yüzeyde beyaz h1 (sayfanın tek h1'i).
 * Kâğıtta arka plan basılmadığı için siyah metne döner; gizlenmesi istenirse yazdirmadaGizle.
 */
/** Kardeş siteler: aynı ekibin diğer sınav rehberleri (sabit https alan adları) */
const KARDES: { url: string; ad: string; tur: string; yayinda: boolean }[] = [
  { url: "https://universiteyolu.com", ad: "Üniversite Yolu", tur: "YKS tercih rehberi", yayinda: true },
  { url: "https://kadroyolu.com.tr", ad: "Kadro Yolu", tur: "KPSS tercih rehberi", yayinda: true },
  { url: "https://lisansustuyolu.com", ad: "Lisansüstü Yolu", tur: "ALES rehberi", yayinda: false },
  { url: "https://uzmanlikyolu.com", ad: "Uzmanlık Yolu", tur: "TUS tercih rehberi", yayinda: false },
  { url: "https://disuzmanyolu.com", ad: "Diş Uzman Yolu", tur: "DUS tercih rehberi", yayinda: false },
];
/* Yayında olmayan site gösterilmez (kırık bağlantı yayımlanmaz). Açmak için yayinda: true yap
   ya da derleme ortamında NEXT_PUBLIC_KARDES_YAYINDA="lisansustuyolu.com,uzmanlikyolu.com" gibi alan adlarını ver. */
const ACIK = (process.env.NEXT_PUBLIC_KARDES_YAYINDA ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const KARDES_GORUNEN = KARDES.filter((k) => k.yayinda || ACIK.includes(new URL(k.url).hostname));

export function SayfaBandi({ etiket, baslik, genislik = "max-w-2xl", yazdirmadaGizle, children }: {
  etiket?: string; baslik: string; genislik?: string; yazdirmadaGizle?: boolean; children?: ReactNode;
}) {
  return (
    <div className={`bant bg-marka text-white print:bg-transparent print:text-black ${yazdirmadaGizle ? "yazdirma" : ""}`}>
      <div className={`mx-auto flex ${genislik} flex-wrap items-end justify-between gap-x-6 gap-y-4 px-4 pt-6 pb-7 md:pt-9 md:pb-10`}>
        <div className="min-w-0">
          {etiket && <p className="font-mono text-xs font-medium tracking-wider text-white/80 uppercase print:text-black">{etiket}</p>}
          <h1 className="mt-1.5 text-3xl font-bold break-words text-white md:text-4xl print:text-black">{baslik}</h1>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Site kabuğu: marka bandı, alt bilgi, mobil alt çubuk ve çerez bandı. Sayfalar kendi <main>'ini verir. */
export function Kabuk({ children }: { children: ReactNode }) {
  const p = yol(usePathname());
  const liste = useListe().length;
  const kiyas = useKiyas().length;
  const etkin = (href: string) => (yol(href) === p ? ("page" as const) : undefined);
  const anaSayfa = p === "/";

  const menu = [
    { href: "/", ad: "Lise ara", sayi: 0 },
    { href: "/hesapla/", ad: "Puan hesapla", sayi: 0 },
    { href: "/tercihlerim/", ad: "Tercihlerim", sayi: liste },
    { href: "/karsilastir/", ad: "Karşılaştır", sayi: kiyas },
    { href: "/rehber/", ad: "Rehber", sayi: 0 },
  ];
  const alt: { href: string; ad: string; uzun: string; Ikon: LucideIcon; sayi: number }[] = [
    { href: "/", ad: "Ara", uzun: "Lise ara", Ikon: Search, sayi: 0 },
    { href: "/hesapla/", ad: "Hesapla", uzun: "Puan hesapla", Ikon: Calculator, sayi: 0 },
    { href: "/tercihlerim/", ad: "Tercihler", uzun: "Tercihlerim", Ikon: ListOrdered, sayi: liste },
    { href: "/karsilastir/", ad: "Kıyas", uzun: "Karşılaştır", Ikon: Columns3, sayi: kiyas },
    { href: "/rehber/", ad: "Rehber", uzun: "LGS rehberi", Ikon: BookOpen, sayi: 0 },
  ];

  return (
    <div className="flex min-h-dvh flex-col pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0">
      <a href="#icerik" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:border focus:border-cam focus:bg-yuzey focus:p-3 focus:text-murekkep">
        İçeriğe geç
      </a>

      {/* Marka bandı: düz çam yüzey. Ana sayfada alt çizgi yok; araç paneli bandın altına yapışır. */}
      <header className={`yazdirma bant bg-marka pt-[env(safe-area-inset-top)] text-white ${anaSayfa ? "" : "border-b border-marka-koyu"}`}>
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 md:h-16">
          <Link href="/" aria-label="Lise Yolu, ana sayfa" className={`-ml-1 flex min-h-11 min-w-0 items-center rounded-md px-1 ${BANT_ODAK}`}>
            <BrandLogo zemin="koyu" dekoratif />
          </Link>

          {/* Mobil: tek kontrol */}
          <Link href="/tercihlerim/" aria-current={etkin("/tercihlerim/")}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-white/45 px-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-marka-koyu aria-[current=page]:border-white aria-[current=page]:bg-marka-koyu md:hidden ${BANT_ODAK}`}>
            Tercihlerim<BantRozet sayi={liste} /><SayiEki n={liste} />
          </Link>

          <nav aria-label="Ana menü" className="hidden self-stretch md:block">
            <ul className="flex h-full items-stretch">
              {menu.map((m) => (
                <li key={m.href} className="flex">
                  <Link href={m.href} aria-current={etkin(m.href)}
                    className={`relative inline-flex min-h-11 items-center gap-2 px-3 text-[15px] font-medium text-white/85 transition-colors duration-200 hover:text-white aria-[current=page]:font-semibold aria-[current=page]:text-white aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-3 aria-[current=page]:after:bottom-0 aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-terra ${BANT_ODAK}`}>
                    {m.ad}<BantRozet sayi={m.sayi} /><SayiEki n={m.sayi} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <div id="icerik" className="flex-1">{children}</div>

      <footer className="yazdirma mt-16 border-t border-cizgi bg-krem">
        <div className="mx-auto max-w-6xl px-4 pt-8 pb-10 text-[15px] text-soluk">
          <p className="flex items-center gap-3 text-murekkep">
            {/* Amblem açık ve koyu temada kendi zemin sürümüyle */}
            <span className="shrink-0 dark:hidden"><BrandLogo surum="amblem" zemin="acik" dekoratif className="size-6" /></span>
            <span className="hidden shrink-0 dark:inline"><BrandLogo surum="amblem" zemin="koyu" dekoratif className="size-6" /></span>
            <span><b className="font-semibold">Lise Yolu</b> · MEB e-Okul verisiyle bağımsız LGS tercih rehberi</span>
          </p>
          <nav aria-label="Alt bilgi bağlantıları" className="mt-4 border-t border-cizgi pt-2">
            <ul className="-ml-2 flex flex-wrap">
              {YASAL.map((y) => (
                <li key={y.href}>
                  <Link href={y.href} aria-current={etkin(y.href)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-murekkep underline-offset-4 hover:underline aria-[current=page]:text-cam">{y.ad}</Link>
                </li>
              ))}
              {REKLAM_ACIK && <li>
                <button type="button" onClick={() => yaz("cerez", "bekliyor")}
                  className="inline-flex min-h-11 items-center px-2 text-murekkep underline-offset-4 hover:underline">
                  Çerez tercihini değiştir
                </button>
              </li>}
            </ul>
          </nav>
          <nav aria-labelledby="kardes-baslik" className="mt-2" data-testid="kardes">
            <p id="kardes-baslik" className="pt-2">Diğer rehberler</p>
            <ul className="-ml-2 flex flex-wrap">
              {KARDES_GORUNEN.map(({ ad, url, tur }) => (
                <li key={url}>
                  <a href={url} className="inline-flex min-h-11 items-center px-2 text-murekkep underline-offset-4 hover:underline">
                    {ad}<span className="ml-1 text-soluk">· {tur}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="mt-3 max-w-2xl">
            Bu site MEB ile resmî bağı olmayan bağımsız bir rehberdir. Kesin bilgi için e-Okul ve MEB duyurularını esas al.
          </p>
        </div>
      </footer>

      <nav aria-label="Alt menü"
        className="yazdirma fixed inset-x-0 bottom-0 z-40 border-t border-cizgi bg-yuzey pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] md:hidden">
        <ul className="flex h-[4.25rem] items-stretch overflow-x-clip">
          {alt.map(({ href, ad, uzun, Ikon, sayi }) => (
            <li key={href} className="flex min-w-0 flex-1">
              <Link href={href} aria-current={etkin(href)} title={uzun}
                className="relative flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[13px] leading-none font-medium text-soluk transition-colors duration-200 aria-[current=page]:text-cam aria-[current=page]:before:absolute aria-[current=page]:before:inset-x-4 aria-[current=page]:before:top-0 aria-[current=page]:before:h-0.5 aria-[current=page]:before:bg-cam">
                <span className="relative">
                  <Ikon size={22} strokeWidth={1.75} aria-hidden="true" />
                  <Rozet sayi={sayi} ust />
                </span>
                {ad}<SayiEki n={sayi} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <CerezBandi />
    </div>
  );
}
