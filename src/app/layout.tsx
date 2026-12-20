import type { Metadata, Viewport } from "next";
import { DM_Sans, Outfit } from "next/font/google";
import type { ReactNode } from "react";
import { Kabuk } from "@/components/Kabuk";
import { SITE } from "@/lib/site";
import "./globals.css";

const dm = DM_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-dm" });
const outfit = Outfit({ subsets: ["latin", "latin-ext"], variable: "--font-outfit" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.name,
  title: { default: SITE.name, template: "%s" },
  icons: { icon: `${SITE.base}/icon.svg` },
  manifest: `${SITE.base}/manifest.json`,
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0f766e" };
export default function Yerlesim({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className={`${dm.variable} ${outfit.variable}`}>
      <body className="font-sans"><Kabuk>{children}</Kabuk></body>
    </html>
  );
}
