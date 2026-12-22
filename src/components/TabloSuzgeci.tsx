"use client";
import { useState } from "react";

const sade = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");

/**
 * Sunucuda çizilmiş tablonun satırlarını adının kelime başına göre süzer (data-ad). Betik yoksa tablo olduğu gibi kalır.
 * Satırlar DOM'da gizlenir; sonuç sayısı aria-live ile duyurulur.
 */
export function TabloSuzgeci({ hedef, etiket, ornek }: { hedef: string; etiket: string; ornek: string }) {
  const [q, setQ] = useState("");
  const [sayi, setSayi] = useState<number | null>(null);
  const suz = (s: string) => {
    setQ(s);
    const t = document.querySelector(`[data-testid="${hedef}"]`);
    if (!t) return;
    const k = sade(s.trim());
    let n = 0;
    t.querySelectorAll<HTMLTableRowElement>("tbody tr[data-ad]").forEach((tr) => {
      const uy = !k || sade(tr.dataset.ad ?? "").split(/[\s-]+/).some((w) => w.startsWith(k));
      tr.hidden = !uy;
      if (uy) n++;
    });
    setSayi(k ? n : null);
  };
  return (
    <div className="mt-6 max-w-sm">
      <label className="block text-[15px] font-medium">{etiket}
        <input type="search" className="giris mt-1" placeholder={ornek} autoComplete="off" enterKeyHint="search" value={q} onChange={(e) => suz(e.target.value)} />
      </label>
      <p aria-live="polite" className="mt-1 min-h-6 text-[15px] text-soluk">{sayi == null ? "" : sayi ? `${sayi} sonuç` : "Eşleşen yok; yazımı kontrol et."}</p>
    </div>
  );
}
