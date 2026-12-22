import type { Metadata } from "next";
import { RehberIcerik } from "@/components/RehberIcerik";
import { REHBER, rehberYolu } from "@/lib/rehber";
import { pageMeta } from "@/lib/site";

type Ozellik = { params: Promise<{ konu: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => REHBER.map((s) => ({ konu: s.slug }));
const bul = async (params: Ozellik["params"]) => { const { konu } = await params; return REHBER.find((s) => s.slug === konu)!; };

export async function generateMetadata({ params }: Ozellik): Promise<Metadata> {
  const s = await bul(params);
  return pageMeta(s.title, s.description, rehberYolu(s));
}
export default async function Sayfa({ params }: Ozellik) {
  return <RehberIcerik s={await bul(params)} />;
}
