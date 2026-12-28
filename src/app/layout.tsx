import type { Metadata, Viewport } from "next";
import { Geist, Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { MergeAnnouncementBanner } from "@/components/layout/MergeAnnouncementBanner";
import { PwaRegister } from "@/components/shared/PwaRegister";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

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
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any", type: "image/x-icon" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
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
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geist.variable} ${plusJakarta.variable} ${hindSiliguri.variable}`}
    >
      <body className="min-h-dvh bg-background text-foreground antialiased">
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
