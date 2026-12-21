import type { Metadata } from "next";
import { OkulSayfasi } from "@/components/OkulSayfasi";
import { okulMeta } from "@/lib/yerMeta";
import { OKULLAR, okulBul } from "@/lib/yerVerisi";

type Ozellik = { params: Promise<{ okul: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => OKULLAR.map((o) => ({ okul: o.slug }));
const bul = async (params: Ozellik["params"]) => okulBul((await params).okul)!;

export async function generateMetadata({ params }: Ozellik): Promise<Metadata> {
  return okulMeta(await bul(params));
}
export default async function Sayfa({ params }: Ozellik) {
  return <OkulSayfasi o={await bul(params)} />;
}
