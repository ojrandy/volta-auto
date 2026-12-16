import type { Metadata } from "next";
import { Archivo, Open_Sans, Roboto } from "next/font/google";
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

export const metadata: Metadata = {
  // Resolves every relative canonical and Open Graph URL against the real domain.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://golfcarts.com"),
  title: "Golf Carts for Sale | GOLFCARTS.COM",
  description: "Factory-direct Whisper golf carts with 60 months 0% APR financing and 90+ stores nationwide.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${openSans.variable} ${roboto.variable} ${archivo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
