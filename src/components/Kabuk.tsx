"use client";
import { BookOpen, Columns3, ListOrdered, Search, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { CerezBandi } from "@/components/CerezBandi";
import { useKiyas, useListe, yaz } from "@/lib/store";

/** Sondaki eğik çizgiyi atar ("/sss/" → "/sss", "/" → "/") */
const yol = (p: string | null) => (p && p !== "/" ? p.replace(/\/+$/, "") || "/" : "/");

const YASAL = [
  { href: "/hakkinda/", ad: "Hakkında" },
  { href: "/sss/", ad: "SSS" },
  { href: "/iletisim/", ad: "İletişim" },
  { href: "/gizlilik-politikasi/", ad: "Gizlilik politikası" },
  { href: "/cerez-politikasi/", ad: "Çerez politikası" },
  { href: "/kullanim-kosullari/", ad: "Kullanım koşulları" },
];

const Rozet = ({ sayi, ust }: { sayi: number; ust?: boolean }) =>
  sayi > 0 ? <span aria-hidden="true" className={`rozet${ust ? " rozet-ust" : ""}`}>{sayi}</span> : null;

/** Ekran okuyucu için sayılı ad: "Tercihlerim, 3 okul" */
const sayili = (ad: string, n: number) => (n > 0 ? `${ad}, ${n} okul` : ad);

/** Site kabuğu: üst çubuk, alt bilgi, mobil alt çubuk ve çerez bandı. Sayfalar kendi <main>'ini verir. */
export function Kabuk({ children }: { children: ReactNode }) {
  const p = yol(usePathname());
  const liste = useListe().length;
  const kiyas = useKiyas().length;
  const etkin = (href: string) => (yol(href) === p ? ("page" as const) : undefined);

  const menu = [
    { href: "/", ad: "Lise ara", sayi: 0 },
    { href: "/tercihlerim/", ad: "Tercihlerim", sayi: liste },
    { href: "/karsilastir/", ad: "Karşılaştır", sayi: kiyas },
    { href: "/sss/", ad: "SSS", sayi: 0 },
  ];
  const alt: { href: string; ad: string; uzun: string; Ikon: LucideIcon; sayi: number }[] = [
    { href: "/", ad: "Ara", uzun: "Lise ara", Ikon: Search, sayi: 0 },
    { href: "/tercihlerim/", ad: "Liste", uzun: "Tercihlerim", Ikon: ListOrdered, sayi: liste },
    { href: "/karsilastir/", ad: "Kıyas", uzun: "Karşılaştır", Ikon: Columns3, sayi: kiyas },
    { href: "/sss/", ad: "Rehber", uzun: "Sık sorulan sorular", Ikon: BookOpen, sayi: 0 },
  ];

  return (
    <div className="flex min-h-dvh flex-col pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0">
      <a href="#icerik" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:border focus:border-cam focus:bg-white focus:p-3">
        İçeriğe geç
      </a>

      <header className="yazdirma border-b border-cizgi bg-krem">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4">
          <Link href="/" aria-label="Lise Yolu, ana sayfa" className="-ml-1 flex min-h-14 min-w-0 items-center rounded-md px-1">
            <BrandLogo dekoratif />
          </Link>

          {/* Mobil: tek kontrol */}
          <Link href="/tercihlerim/" aria-current={etkin("/tercihlerim/")} aria-label={sayili("Tercihlerim", liste)}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-cizgi-koyu bg-white px-3 text-[15px] font-semibold text-murekkep aria-[current=page]:border-cam aria-[current=page]:text-cam md:hidden">
            Tercihlerim<Rozet sayi={liste} />
          </Link>

          <nav aria-label="Ana menü" className="hidden md:block">
            <ul className="flex items-center">
              {menu.map((m) => (
                <li key={m.href}>
                  <Link href={m.href} aria-current={etkin(m.href)} aria-label={m.sayi > 0 ? sayili(m.ad, m.sayi) : undefined}
                    className="relative inline-flex min-h-14 items-center gap-2 px-3 text-[15px] font-medium text-soluk hover:text-murekkep aria-[current=page]:text-murekkep aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-3 aria-[current=page]:after:-bottom-px aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-cam">
                    {m.ad}<Rozet sayi={m.sayi} />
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
            <BrandLogo surum="amblem" dekoratif className="size-6" />
            <span><b className="font-semibold">Lise Yolu</b> · MEB e-Okul verisiyle bağımsız LGS tercih rehberi</span>
          </p>
          <nav aria-label="Yasal bağlantılar" className="mt-4 border-t border-cizgi pt-2">
            <ul className="-ml-2 flex flex-wrap">
              {YASAL.map((y) => (
                <li key={y.href}>
                  <Link href={y.href} aria-current={etkin(y.href)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-murekkep underline-offset-4 hover:underline aria-[current=page]:text-cam">{y.ad}</Link>
                </li>
              ))}
              <li>
                <button type="button" onClick={() => yaz("cerez", "bekliyor")}
                  className="inline-flex min-h-11 items-center px-2 text-murekkep underline-offset-4 hover:underline">
                  Çerez tercihini değiştir
                </button>
              </li>
            </ul>
          </nav>
          <p className="mt-3 max-w-2xl">
            Bu site MEB ile resmî bağı olmayan bağımsız bir rehberdir. Kesin bilgi için e-Okul ve MEB duyurularını esas al.
          </p>
        </div>
      </footer>

      <nav aria-label="Alt menü"
        className="yazdirma fixed inset-x-0 bottom-0 z-40 border-t border-cizgi bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="flex h-[4.25rem] items-stretch">
          {alt.map(({ href, ad, uzun, Ikon, sayi }) => (
            <li key={href} className="flex min-w-0 flex-1">
              <Link href={href} aria-current={etkin(href)} aria-label={sayili(uzun, sayi)}
                className="relative flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[13px] leading-none font-medium text-soluk aria-[current=page]:text-cam aria-[current=page]:before:absolute aria-[current=page]:before:inset-x-4 aria-[current=page]:before:top-0 aria-[current=page]:before:h-0.5 aria-[current=page]:before:bg-cam">
                <span className="relative">
                  <Ikon size={22} strokeWidth={1.75} aria-hidden="true" />
                  <Rozet sayi={sayi} ust />
                </span>
                {ad}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <CerezBandi />
    </div>
  );
}
