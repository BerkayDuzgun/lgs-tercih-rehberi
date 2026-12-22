"use client";
import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";

/**
 * 404'te eski ya da yanlış adresten tahmin: /okul/<ad>/ → o adla arama, /il/<il>/… → il sayfası.
 * Adres yalnız tarayıcıda bilinir (sayfa statik); tahmin yoksa yalnız arama kutusu görünür.
 */
export function BulunamadiOneri({ iller }: { iller: [string, string][] }) {
  const [oneri, setOneri] = useState<{ q: string; il: [string, string] | null } | null>(null);
  useEffect(() => {
    const p = decodeURIComponent(location.pathname.slice(SITE.base.length)).split("/").filter(Boolean);
    const il = p[0] === "il" && p[1] ? iller.find(([s]) => s === p[1]) ?? null : null;
    const ham = p[0] === "okul" || p[0] === "il" ? p.slice(1).join(" ") : p.join(" ");
    const q = ham.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
    setOneri({ q, il });
  }, [iller]);
  return (
    <>
      {oneri?.il && (
        <p className="mt-4">
          <a className="text-cam underline underline-offset-4" href={`${SITE.base}/il/${oneri.il[0]}/`} data-testid="oneri-il">{oneri.il[1]} liseleri taban puanları</a> sayfasına gidebilirsin.
        </p>
      )}
      <form action={`${SITE.base}/`} method="get" role="search" className="mt-6" key={oneri?.q ?? ""}>
        <label htmlFor="bulunamadi-q" className="block font-medium">Okul ya da ilçe ara</label>
        <div className="mt-2 flex gap-2">
          <input id="bulunamadi-q" name="q" type="search" defaultValue={oneri?.q ?? ""} enterKeyHint="search" autoComplete="off"
            placeholder="ör. Kadıköy Anadolu Lisesi" className="giris min-w-0 flex-1" data-testid="oneri-q" />
          <button type="submit" className="dugme-ana shrink-0">Ara</button>
        </div>
      </form>
    </>
  );
}
