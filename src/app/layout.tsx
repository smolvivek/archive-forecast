import type { Metadata } from "next";
import { Instrument_Serif, Inter, IBM_Plex_Mono } from "next/font/google";
import SmoothScroll from "@/components/ui/SmoothScroll";
import ScrollProgress from "@/components/editorial/ScrollProgress";
import "./globals.css";

const display = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument" });
const body = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono" });

export const metadata: Metadata = {
  metadataBase: new URL("https://archive-forecast.vercel.app"),
  title: "ARCHIVE // ORACLE — what to wear next: streetwear, everyday & outdoor",
  description: "A visual, plain-English guide to the fashion trends coming next, with outfit breakdowns for streetwear, everyday wear and outdoor looks, and the sources behind every call.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <ScrollProgress />
        <SmoothScroll>{children}</SmoothScroll>
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
