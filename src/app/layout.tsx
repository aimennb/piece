import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/styles/globals.css";
import { cn } from "@/lib/utils";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CookieBanner } from "@/components/cookie-banner";

export const metadata: Metadata = {
  title: {
    template: "%s | Pièce Autoparts",
    default: "Pièce Autoparts - Pièces détachées auto & moto"
  },
  description: "Vente de pièces détachées auto et moto en France.",
  metadataBase: new URL("https://example.com"),
  openGraph: {
    title: "Pièce Autoparts",
    description: "Catalogue de pièces détachées auto et moto.",
    url: "https://example.com",
    siteName: "Pièce Autoparts",
    locale: "fr_FR",
    type: "website"
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={cn("min-h-screen bg-white font-sans antialiased text-neutral-900")}
        >
        <Providers>
          <div className="flex min-h-screen flex-col">
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </div>
          <CookieBanner />
        </Providers>
      </body>
    </html>
  );
}
