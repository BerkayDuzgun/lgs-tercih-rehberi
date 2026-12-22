import type { Metadata } from "next";
import { TurSayfasi } from "@/components/TurSayfasi";
import { TUR_GRUPLARI, turBul, turMeta } from "@/lib/turVerisi";

type Ozellik = { params: Promise<{ tur: string; il: string }> };
export const dynamicParams = false;
/** Yalnız ölçütü geçen il × tür çiftleri üretilir (turVerisi.ts, README) */
export const generateStaticParams = () => TUR_GRUPLARI.flatMap((g) => g.iller.filter((x) => x.sayfa).map((x) => ({ tur: g.slug, il: x.il.slug })));
const bul = async (params: Ozellik["params"]) => {
  const { tur, il } = await params;
  const g = turBul(tur)!;
  return { g, il: g.iller.find((x) => x.il.slug === il && x.sayfa)!.il };
};

export async function generateMetadata({ params }: Ozellik): Promise<Metadata> {
  const { g, il } = await bul(params);
  return turMeta(g, il);
}
export default async function Sayfa({ params }: Ozellik) {
  const { g, il } = await bul(params);
  return <TurSayfasi g={g} il={il} />;
}
