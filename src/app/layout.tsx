import type { Metadata, Viewport } from "next";
import { Geist, Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";
import Script from "next/script";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { MergeAnnouncementBanner } from "@/components/layout/MergeAnnouncementBanner";
import { JsonLd } from "@/components/seo/JsonLd";
import { PwaRegister } from "@/components/shared/PwaRegister";
import { SITE_OG_IMAGE, SITE_TWITTER_IMAGE } from "@/lib/seo";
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

const hindSiliguri = localFont({
  src: [
    { path: "./fonts/hind-siliguri-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/hind-siliguri-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/hind-siliguri-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/hind-siliguri-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-hind-siliguri",
  display: "swap",
  preload: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0951-0952, U+0964-0965, U+0980-09FE, U+1CD0, U+1CD2, U+1CD5-1CD6, U+1CD8, U+1CE1, U+1CEA, U+1CED, U+1CF2, U+1CF5-1CF7, U+200C-200D, U+20B9, U+25CC, U+A8F1, U+11DF0-11DF1",
    },
  ],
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
  keywords: [
    "PawNir",
    "Bangladesh animal welfare",
    "veterinary clinics Bangladesh",
    "64 districts vets",
    "DLS 16358",
    "pet adoption Dhaka",
    "dog rescue Bangladesh",
    "cat rescue Bangladesh",
    "lost pet alerts",
    "pet blood donors",
    "animal shelters Bangladesh",
    "foster homes Bangladesh",
    "Kuttawaala",
    "Catwaala",
    "PetBhai",
  ],
  authors: [{ name: "PawNir", url: "https://pawnir.com" }],
  creator: "PawNir",
  publisher: "PawNir",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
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
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "PawNir — Bangladesh's Animal Safety & Care Network",
    description:
      "Verified vets, dog & cat adoption, blood donor registry, foster care, and live rescue alerts.",
    images: [SITE_TWITTER_IMAGE],
  },
};

const ORGANIZATION_JSON_LD: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "PawNir",
  alternateName: ["Kuttawaala", "Catwaala"],
  url: "https://pawnir.com",
  logo: {
    "@type": "ImageObject",
    url: "https://pawnir.com/pawnir-logo.webp",
  },
  email: "contact@pawnir.com",
  description:
    "Bangladesh's unified animal safety, veterinary care, rescue, adoption, blood donor, foster, and community platform.",
  sameAs: [
    "https://www.facebook.com/kuttawaalaa/",
    "https://www.instagram.com/kutta_waala",
    "https://www.youtube.com/@kuttawaala",
    "https://www.tiktok.com/@kuttawaala",
  ],
};

const WEBSITE_JSON_LD: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "PawNir",
  url: "https://pawnir.com",
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: "https://pawnir.com/vets?q={search_term_string}",
    },
    "query-input": "required name=search_term_string",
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
        <JsonLd data={ORGANIZATION_JSON_LD} />
        <JsonLd data={WEBSITE_JSON_LD} />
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
