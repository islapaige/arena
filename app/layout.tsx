import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { DM_Serif_Display, Outfit, Caveat } from "next/font/google";
import { LanguageProvider } from "@/components/LanguageProvider";
import { SessionProvider } from "@/components/SessionProvider";
import "./globals.css";

const heading = DM_Serif_Display({ subsets: ["latin"], weight: "400", variable: "--font-heading" });
const body = Outfit({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body" });
const hand = Caveat({ subsets: ["latin"], weight: ["500"], variable: "--font-hand" });

export const metadata: Metadata = {
  title: "Arena",
  description: "Tu coach del sol · Your sun coach",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFAF7",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${heading.variable} ${body.variable} ${hand.variable}`}>
      <body>
        <LanguageProvider>
          <SessionProvider>{children}</SessionProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
