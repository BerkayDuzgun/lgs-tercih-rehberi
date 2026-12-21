import type { Metadata } from "next";
import { YerSayfasi } from "@/components/YerSayfasi";
import { yerMeta } from "@/lib/yerMeta";
import { ILLER, ilceAdi, ilceYolu } from "@/lib/yerVerisi";

type Ozellik = { params: Promise<{ il: string; ilce: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => ILLER.flatMap((x) => x.ilceler.filter((y) => y.sayfa).map((y) => ({ il: x.slug, ilce: y.slug })));
const bul = async (params: Ozellik["params"]) => {
  const { il, ilce } = await params, x = ILLER.find((y) => y.slug === il)!;
  return { il: x, ilce: x.ilceler.find((y) => y.slug === ilce)! };
};

export async function generateMetadata({ params }: Ozellik): Promise<Metadata> {
  const { il, ilce } = await bul(params);
  return yerMeta(ilceAdi(il, ilce), ilce.programlar, ilceYolu(il, ilce));
}
export default async function Sayfa({ params }: Ozellik) {
  return <YerSayfasi {...await bul(params)} />;
}
