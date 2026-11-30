import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { brand } from "@/lib/brand";

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  title: {
    default: `${brand.name} Motors — ${brand.tagline}`,
    template: `%s · ${brand.name} Motors`,
  },
  description:
    "Verified used cars from dealers across Accra, at the real asking price. Name your budget, let the site bargain for you, and get the dealer's number only when a price is agreed.",
  openGraph: {
    title: `${brand.name} Motors — ${brand.tagline}`,
    description:
      "Verified used cars in Accra with a negotiation built into the price. Name your budget and let the site do the haggling.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GH">
      <body className="grain min-h-screen antialiased">
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
