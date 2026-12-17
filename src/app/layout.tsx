import { SITE_NAME, SITE_URL } from "@/lib/brand";
import type { Metadata, Viewport } from "next";
import { Archivo, Barlow, Inter, Open_Sans, Roboto } from "next/font/google";
import "./globals.css";

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
});

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: "600",
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

// Admin only. Not preloaded, so public pages never download them.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false });
const barlow = Barlow({ variable: "--font-barlow", subsets: ["latin"], weight: ["600", "700"], preload: false });

export const metadata: Metadata = {
  // Resolves every relative canonical and Open Graph URL against the real domain.
  metadataBase: new URL(SITE_URL),
  title: `Golf Carts for Sale | ${SITE_NAME}`,
  description: "Factory-direct Whisper golf carts with 60 months 0% APR financing and 90+ stores nationwide.",
  applicationName: SITE_NAME,
  formatDetection: { telephone: false },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${openSans.variable} ${roboto.variable} ${archivo.variable} ${inter.variable} ${barlow.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
