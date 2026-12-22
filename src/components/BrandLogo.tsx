/**
 * Lise Yolu amblemi: iki eğik sayfa/çatı biçimi alttan birbirine yaklaşır, aralarındaki boşluk yukarı doğru
 * açılan bir yol çizer. İki biçimin üst kenarları aynı yükselen doğru üzerindedir (yüzdelik eğrisi gibi);
 * sağdaki daha uzundur. Favicon ve uygulama ikonları (public/favicon.svg, icon-*.png, apple-touch-icon.png, og-v2.png) bu geometrinin aynısını kullanır:
 * burayı değiştirirsen o dosyaları da güncelle.
 */
export const AMBLEM_VIEWBOX = "0 0 32 32";
export const AMBLEM_PATHS = [
  { d: "M3 11L9.5 9L14.5 27H8Z", rol: "ana" }, // sol sayfa: çam (koyu zeminde fildişi)
  { d: "M22.5 5L29 3L24 27H17.5Z", rol: "vurgu" }, // sağ sayfa: terracotta
] as const;

const RENK = {
  acik: { ana: "#1B5E4B", vurgu: "#C85A32" },
  koyu: { ana: "#FBF9F4", vurgu: "#EE9473" },
} as const;

type Ozellik = {
  surum?: "tam" | "amblem";
  zemin?: "acik" | "koyu";
  className?: string;
  /** Yanında zaten "Lise Yolu" yazan yerlerde ekran okuyucudan gizler */
  dekoratif?: boolean;
};

function Amblem({ zemin, className }: { zemin: "acik" | "koyu"; className?: string }) {
  return (
    <svg viewBox={AMBLEM_VIEWBOX} aria-hidden="true" focusable="false" className={className}>
      {AMBLEM_PATHS.map((p) => <path key={p.d} d={p.d} fill={RENK[zemin][p.rol]} />)}
    </svg>
  );
}

export function BrandLogo({ surum = "tam", zemin = "acik", className, dekoratif = false }: Ozellik) {
  const erisim = dekoratif ? { "aria-hidden": true as const } : { role: "img", "aria-label": "Lise Yolu" };
  if (surum === "amblem") {
    return (
      <span {...erisim} className={`inline-block shrink-0 ${className ?? "size-8"}`}>
        <Amblem zemin={zemin} className="block size-full" />
      </span>
    );
  }
  const koyu = zemin === "koyu";
  return (
    <span {...erisim} className={`inline-flex items-center gap-2 ${className ?? ""}`}>
      <Amblem zemin={zemin} className="block size-8 shrink-0" />
      <span className={`text-[19px] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap ${koyu ? "text-[#FBF9F4]" : "text-murekkep"}`}>
        Lise Yolu
      </span>
      {/* "LGS" CSS ile çizilir: bağlantının görünen yazısı "Lise Yolu" kalır, erişilebilir adla örtüşür (WCAG 2.5.3) */}
      <span data-t="LGS" className={`rounded-sm border px-1 max-[359px]:hidden py-0.5 font-mono text-[10px] leading-none font-medium tracking-[0.12em] after:content-[attr(data-t)] ${koyu ? "border-white/45 text-white/85" : "border-cizgi-koyu text-soluk"}`} />
    </span>
  );
}
