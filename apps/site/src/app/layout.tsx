import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { HashAnchor } from "@/components/layout/hash-anchor";
import { Analytics } from "@/components/layout/analytics";

const satoshi = localFont({
  src: "../../../../packages/tokens/fonts/Satoshi-Variable.woff2",
  variable: "--font-satoshi",
  weight: "300 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://hummingbot.org"),
  title: "Hummingbot — Open Source Market Making Engine",
  description:
    "Self-hosted market making infrastructure across 39+ CEX and DEX venues. Apache 2.0, local keys, full order visibility.",
};

// Always default to dark mode unless the user explicitly toggled hb-theme.
const themeScript = `(function(){try{var s=localStorage.getItem('hb-theme');var t=(s==='light'||s==='dark')?s:'dark';document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${satoshi.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground selection:bg-primary/25 selection:text-foreground">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <HashAnchor />
        <Analytics id={process.env.NEXT_PUBLIC_GA_ID} />
        {children}
      </body>
    </html>
  );
}
