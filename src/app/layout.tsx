import type { Metadata, Viewport } from "next";
import "./globals.css";
import { DemoBanner } from "@/components/demo-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const SITE_URL = "https://cpgmoe-atlas-web.vercel.app";
const TITLE = "CPGMoE Atlas — predicted single-cell DNA methylation";
const DESCRIPTION =
  "Search 485,403 CpG sites with predicted methylation across 2,093 tissue and cell-type groups. Query by gene, probe or GRCh38 region, and browse tissues, cell types and spatial sections.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s · CPGMoE Atlas",
  },
  description: DESCRIPTION,
  applicationName: "CPGMoE Atlas",
  keywords: [
    "CPGMoE",
    "DNA methylation",
    "single-cell",
    "atlas",
    "CpG",
    "GRCh38",
    "epigenetics",
    "transcriptome",
  ],
  authors: [{ name: "CPGMoE Atlas" }],
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    siteName: "CPGMoE Atlas",
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "CPGMoE Atlas — predicted single-cell methylation",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og.png"],
  },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#156E86",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:text-primary"
        >
          Skip to content
        </a>
        <SiteHeader />
        <div className="pt-14">
          <DemoBanner />
          <main id="main">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
