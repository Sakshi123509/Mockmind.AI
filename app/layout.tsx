import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Bricolage_Grotesque, Abel, JetBrains_Mono } from "next/font/google";

// @ts-ignore -- Next.js resolves global CSS imports at build time.
import "./globals.css";
// @ts-ignore -- Next.js resolves global CSS imports at build time.
import "./(auth)/auth.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const abel = Abel({ subsets: ["latin"], weight: "400", variable: "--font-abel", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: "MockMind AI",
  description: "AI-powered placement and interview preparation",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider afterSignOutUrl="/">
      <html lang="en" className={`${bricolage.variable} ${abel.variable} ${jetbrains.variable}`}>
        <body>
          <div className="mm-bg" aria-hidden="true">
            <i className="mm-aurora a" />
            <i className="mm-aurora b" />
            <i className="mm-aurora c" />
            <div className="mm-code mm-code-l" />
            <div className="mm-code mm-code-r" />
            <i className="mm-dot" />
            <i className="mm-dot" />
            <i className="mm-dot" />
            <i className="mm-dot" />
            <i className="mm-dot" />
            <i className="mm-dot" />
          </div>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}