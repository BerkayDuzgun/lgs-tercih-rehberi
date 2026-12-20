import type { Metadata } from "next";
import { Yonlendir } from "./Yonlendir";

export const metadata: Metadata = {
  title: "Lise ara – Lise Yolu",
  description: "Lise arama ekranı ana sayfaya taşındı.",
  robots: { index: false },
};

export default function Sayfa() {
  return (
    <main className="metin">
      <h1>Lise arama ana sayfada</h1>
      <Yonlendir />
    </main>
  );
}
