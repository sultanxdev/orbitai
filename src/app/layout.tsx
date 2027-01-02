import type { Metadata } from "next";
import { Geist_Mono, Inter, Manrope } from "next/font/google";
import { OrbitPreloader } from "@/components/brand/OrbitPreloader";
import { TopRouteProgress } from "@/components/brand/TopRouteProgress";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-geist-mono",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://orbitai.sultanx.dev";
const DEFAULT_TITLE = "OrbitAI — A smarter first response to every property enquiry";
const DEFAULT_DESCRIPTION =
  "Custom Hinglish AI calling agent for Indian real estate teams. Meta & Google Ads form leads are saved to PostgreSQL, called within 30 seconds, qualified, and booked for site visits.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "OrbitAI",
  title: {
    default: DEFAULT_TITLE,
    template: "%s | OrbitAI",
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "OrbitAI",
    "real estate AI calling agent",
    "Hinglish voice AI",
    "Indian real estate lead qualification",
    "Meta Lead Ads auto caller",
    "Google Ads lead form calling agent",
    "LiveKit voice agent",
    "Sarvam AI real estate",
    "Digital Property Kit SMS delivery",
    "TRAI compliant AI dialer",
  ],
  authors: [{ name: "OrbitAI" }],
  creator: "OrbitAI",
  publisher: "OrbitAI",
  category: "Real Estate Technology",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "OrbitAI",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  other: {
    "geo.region": "IN",
    "geo.placename": "India",
    language: "en-IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`${manrope.variable} ${inter.variable} ${geistMono.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-[#06090f] font-sans text-slate-100 antialiased selection:bg-[#FCE9DF] selection:text-[#202310]">
        <OrbitPreloader />
        <TopRouteProgress />
        {children}
      </body>
    </html>
  );
}
