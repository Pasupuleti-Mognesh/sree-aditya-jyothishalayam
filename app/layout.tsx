import type { Metadata } from "next";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import { SiteSplashCursor } from "@/components/splash-cursor";
import { siteName } from "@/data/public-content";
import "./globals.css";
import "./public-site.css";

export const metadata: Metadata = {
  title: `${siteName} | Vedic Astrology & Vastu`,
  description:
    `Explore Vedic astrology, Vastu Shastra and traditional guidance from ${siteName}.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <SiteSplashCursor />
        {children}
      </body>
    </html>
  );
}
