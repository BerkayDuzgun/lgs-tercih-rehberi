"use client";
import { BookOpen, GraduationCap, ListChecks, Search, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { filtreAc, useFiltreSayisi } from "@/components/aramaDurumu";
import { CerezBandi } from "@/components/CerezBandi";
import { useListe, yaz } from "@/lib/store";

/** Sondaki eğik çizgiyi atar ("/okullar/" → "/okullar", "/" → "/") */
const yol = (p: string | null) => (p && p !== "/" ? p.replace(/\/+$/, "") || "/" : "/");

const MENU = [
  { href: "/okullar/", ad: "Okullar" },
  { href: "/tercihlerim/", ad: "Tercihlerim" },
  { href: "/karsilastir/", ad: "Karşılaştır" },
  { href: "/sss/", ad: "SSS" },
];

const YASAL = [
  { href: "/hakkinda/", ad: "Hakkında" },
  { href: "/sss/", ad: "SSS" },
  { href: "/iletisim/", ad: "İletişim" },
  { href: "/gizlilik-politikasi/", ad: "Gizlilik politikası" },
  { href: "/cerez-politikasi/", ad: "Çerez politikası" },
  { href: "/kullanim-kosullari/", ad: "Kullanım koşulları" },
];

function Rozet({ sayi }: { sayi: number }) {
  if (sayi <= 0) return null;
  return <span aria-hidden="true" className="rozet">{sayi}</span>;
}

/** Site kabuğu: üst çubuk, alt bilgi, mobil alt çubuk ve çerez bandı. Sayfalar kendi <main>'ini verir. */
export function Kabuk({ children }: { children: ReactNode }) {
  const p = yol(usePathname());
  const liste = useListe().length;
  const filtre = useFiltreSayisi();
  const etkin = (href: string) => (yol(href) === p ? ("page" as const) : undefined);
  const listeEtiket = liste > 0 ? `Tercihlerim, ${liste} okul` : "Tercihlerim";
  const filtreEtiket = filtre > 0 ? `Filtrele, ${filtre} filtre etkin` : "Filtrele";
  const altOge = "relative flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[13px] font-medium text-soluk aria-[current=page]:text-teal-koyu";

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <a href="#icerik" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-white focus:p-3">
        İçeriğe geç
      </a>
      <header className="yazdirma sticky top-0 z-30 border-b border-cizgi bg-krem/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4">
          <Link href="/" className="flex min-h-14 min-w-0 items-center gap-2 font-baslik text-lg font-bold text-teal-koyu">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-teal-koyu text-white"><GraduationCap size={20} aria-hidden="true" /></span>
            <span className="truncate">LGS Lise Rehberi</span>
          </Link>
          <nav aria-label="Ana menü" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {MENU.map((m) => (
                <li key={m.href}>
                  <Link href={m.href} aria-current={etkin(m.href)}
                    aria-label={m.href === "/tercihlerim/" ? listeEtiket : undefined}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 font-medium text-murekkep hover:bg-teal-acik aria-[current=page]:bg-teal-acik aria-[current=page]:text-teal-koyu">
                    {m.ad}
                    {m.href === "/tercihlerim/" && <Rozet sayi={liste} />}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <div id="icerik" className="flex-1">{children}</div>

      <footer className="yazdirma mt-12 border-t border-cizgi bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8 text-[15px] text-soluk">
          <nav aria-label="Yasal bağlantılar">
            <ul className="flex flex-wrap gap-x-1 gap-y-1">
              {YASAL.map((y) => (
                <li key={y.href}>
                  <Link href={y.href} className="inline-flex min-h-11 items-center rounded-lg px-2 text-murekkep underline-offset-4 hover:underline">{y.ad}</Link>
                </li>
              ))}
              <li>
                <button type="button" onClick={() => yaz("cerez", "bekliyor")}
                  className="inline-flex min-h-11 items-center rounded-lg px-2 text-murekkep underline-offset-4 hover:underline">
                  Çerez tercihini değiştir
                </button>
              </li>
            </ul>
          </nav>
          <p className="mt-4 px-2">
            Bu site MEB ile resmî bağı olmayan bağımsız bir rehberdir. Kesin bilgi için e-Okul ve MEB duyurularını esas al.
          </p>
        </div>
      </footer>

      <nav aria-label="Hızlı menü"
        className="yazdirma fixed inset-x-0 bottom-0 z-40 border-t border-cizgi bg-white/95 px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgb(35_49_47/0.06)] backdrop-blur md:hidden">
        <ul className="flex items-stretch gap-1">
          <li className="flex flex-1">
            <Link href="/okullar/" className={altOge} aria-current={etkin("/okullar/")}>
              <Search size={22} aria-hidden="true" />Ara
            </Link>
          </li>
          <li className="flex flex-1">
            {p === "/okullar" ? (
              <button type="button" className={altOge} onClick={() => filtreAc()} aria-label={filtreEtiket}>
                <span className="relative"><SlidersHorizontal size={22} aria-hidden="true" />{filtre > 0 && <span aria-hidden="true" className="rozet rozet-ust">{filtre}</span>}</span>
                Filtrele
              </button>
            ) : (
              <Link href="/okullar/?filtre=1" className={altOge} aria-label={filtreEtiket}>
                <span className="relative"><SlidersHorizontal size={22} aria-hidden="true" />{filtre > 0 && <span aria-hidden="true" className="rozet rozet-ust">{filtre}</span>}</span>
                Filtrele
              </Link>
            )}
          </li>
          <li className="flex flex-1">
            <Link href="/tercihlerim/" className={altOge} aria-current={etkin("/tercihlerim/")} aria-label={listeEtiket}>
              <span className="relative"><ListChecks size={22} aria-hidden="true" />{liste > 0 && <span aria-hidden="true" className="rozet rozet-ust">{liste}</span>}</span>
              Tercihlerim
            </Link>
          </li>
          <li className="flex flex-1">
            <Link href="/sss/" className={altOge} aria-current={etkin("/sss/")}>
              <BookOpen size={22} aria-hidden="true" />Rehber
            </Link>
          </li>
        </ul>
      </nav>

      <CerezBandi />
    </div>
  );
}
