"use client";
import Link from "next/link";
import { useOkulVerisi, yer } from "@/components/okulYardim";
import { puanYaz } from "@/lib/bicim";
import { useListe } from "@/lib/store";

export function KayitliListe() {
  const liste = useListe(), { veri } = useOkulVerisi();
  if (!liste.length) return <p data-testid="kayitli-bos">Bu cihazda kayıtlı tercihin yok.</p>;
  return (
    <>
      <ol data-testid="kayitli-liste">
        {liste.map((id) => {
          const p = veri?.harita.get(id);
          return <li key={id}>{p ? <><strong>{p.ad}</strong> · {yer(p)} · taban {puanYaz(p.taban)}</> : `Okul ${id}`}</li>;
        })}
      </ol>
      <p><Link prefetch={false} href="/tercihlerim/">Listeyi aç ve düzenle</Link></p>
    </>
  );
}
