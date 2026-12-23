import type { Metadata, Viewport } from "next";
import { DM_Sans, IBM_Plex_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { HizmetCalisani } from "@/components/HizmetCalisani";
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
    icon: [{ url: `${SITE.base}/favicon.svg`, type: "image/svg+xml" }, { url: `${SITE.base}/favicon-48.png`, sizes: "48x48", type: "image/png" }, { url: `${SITE.base}/favicon.ico`, sizes: "16x16 32x32 48x48" }],
    apple: `${SITE.base}/apple-touch-icon.png`,
  },
  // iOS ana ekran uygulaması; durum çubuğu içeriğin üstüne binmesin diye "default"
  appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "default" },
  // iOS taban puanlarını ve kurum kodlarını telefon numarası sanıp bağlantıya çevirmesin
  formatDetection: { telephone: false, address: false, email: false },
  // AdSense site doğrulaması: yalnız yayıncı kimliği tanımlıyken
  ...(REKLAM.istemci ? { other: { "google-adsense-account": REKLAM.istemci } } : {}),
};
/** Tarayıcı çubuğu marka bandıyla aynı renk: bant her iki temada aynı koyu çam */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#115E59" },
    { media: "(prefers-color-scheme: dark)", color: "#115E59" },
  ],
};
export default function Yerlesim({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className={`${dm.variable} ${mono.variable}`}>
      <body className="font-sans"><Kabuk>{children}</Kabuk><HizmetCalisani /></body>
    </html>
  );
}
