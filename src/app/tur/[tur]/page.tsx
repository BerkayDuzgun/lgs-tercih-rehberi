import type { Metadata } from "next";
import { TurSayfasi } from "@/components/TurSayfasi";
import { TUR_GRUPLARI, turBul, turMeta } from "@/lib/turVerisi";

type Ozellik = { params: Promise<{ tur: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => TUR_GRUPLARI.map((g) => ({ tur: g.slug }));
const bul = async (params: Ozellik["params"]) => turBul((await params).tur)!;

export async function generateMetadata({ params }: Ozellik): Promise<Metadata> {
  return turMeta(await bul(params));
}
export default async function Sayfa({ params }: Ozellik) {
  return <TurSayfasi g={await bul(params)} />;
}
