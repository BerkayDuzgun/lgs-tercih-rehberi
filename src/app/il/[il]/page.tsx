import type { Metadata } from "next";
import { YerSayfasi } from "@/components/YerSayfasi";
import { yerMeta } from "@/lib/yerMeta";
import { ILLER, ilYolu } from "@/lib/yerVerisi";

type Ozellik = { params: Promise<{ il: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => ILLER.map((x) => ({ il: x.slug }));
const bul = async (params: Ozellik["params"]) => { const { il } = await params; return ILLER.find((x) => x.slug === il)!; };

export async function generateMetadata({ params }: Ozellik): Promise<Metadata> {
  const il = await bul(params);
  return yerMeta(il.ad, il.programlar, ilYolu(il));
}
export default async function Sayfa({ params }: Ozellik) {
  return <YerSayfasi il={await bul(params)} />;
}
