import type { CSSProperties } from "react";
import { YONLER, YON_RENK, type Yon } from "@/lib/yon";

/** Yön etiketi: renkli nokta + metin (renk tek başına anlam taşımaz); okul türü şeridiyle karışmasın diye şerit değil hap */
export function YonEtiketi({ y, buyuk }: { y: Yon | null; buyuk?: boolean }) {
  if (!y) return null;
  return (
    <span data-yon={y} className={`yon-hap ${buyuk ? "text-[15px]" : "text-[13px]"}`} style={{ "--yon": YON_RENK[y].css } as CSSProperties}>
      {YONLER[y].ad}
    </span>
  );
}
