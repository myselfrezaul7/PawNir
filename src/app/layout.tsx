import type { Metadata, Viewport } from "next";
import Script from "next/script";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { MergeAnnouncementBanner } from "@/components/layout/MergeAnnouncementBanner";
import { PwaRegister } from "@/components/shared/PwaRegister";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://pawnir.com"),
  alternates: {
    canonical: "https://pawnir.com",
  },
  title: {
    default: "PawNir — Bangladesh's Animal Safety, Rescue & Vet Care Network",
    template: "%s | PawNir",
  },
  description:
    "Uniting Kuttawaala and Catwaala under one roof: verified 64-district veterinary care, dog & cat adoption, live lost-pet alerts, blood donors, foster homes, and rescue resources across Bangladesh.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "en_BD",
    url: "https://pawnir.com",
    siteName: "PawNir",
    title: "PawNir — One Home for Animal Safety & Care in Bangladesh",
    description:
      "Find verified vets across all 64 districts, adopt rescued dogs and cats, broadcast lost-pet alerts, locate pet blood donors, and connect with foster homes.",
    images: ["/og-image.svg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "PawNir — Bangladesh's Animal Safety & Care Network",
    description:
      "Verified vets, dog & cat adoption, blood donor registry, foster care, and live rescue alerts.",
    images: ["/og-image.svg"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f6" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

const BANNER_PREPAINT_SCRIPT =
  'try{if(localStorage.getItem("pawnir_merge_banner_dismissed")==="1"){document.documentElement.dataset.mergeBannerDismissed="true";}}catch(e){}';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Hind+Siliguri:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Script id="pawnir-banner-prepaint" strategy="beforeInteractive">
          {BANNER_PREPAINT_SCRIPT}
        </Script>
        <ThemeProvider>
          <PwaRegister />
          <MergeAnnouncementBanner />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
