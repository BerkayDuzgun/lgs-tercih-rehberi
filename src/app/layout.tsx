import type { Metadata, Viewport } from "next";
import { DM_Sans, IBM_Plex_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { Kabuk } from "@/components/Kabuk";
import { REKLAM, SITE } from "@/lib/site";
import "./globals.css";

const dm = DM_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-dm" });
const mono = IBM_Plex_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--font-plex-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.name,
  title: { default: SITE.name, template: "%s" },
  icons: {
    icon: [{ url: `${SITE.base}/favicon.svg`, type: "image/svg+xml" }],
    apple: `${SITE.base}/icon-192.svg`,
  },
  manifest: `${SITE.base}/manifest.json`,
  // AdSense site doğrulaması: yalnız yayıncı kimliği tanımlıyken
  ...(REKLAM.istemci ? { other: { "google-adsense-account": REKLAM.istemci } } : {}),
};
/** Tarayıcı çubuğu marka bandıyla aynı renk: bant her iki temada aynı koyu çam */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1B5E4B" },
    { media: "(prefers-color-scheme: dark)", color: "#1B5E4B" },
  ],
};
export default function Yerlesim({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className={`${dm.variable} ${mono.variable}`}>
      <body className="font-sans"><Kabuk>{children}</Kabuk></body>
    </html>
  );
}
