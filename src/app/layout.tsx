import type { Metadata } from "next";
import { Geist_Mono, Inter, Manrope } from "next/font/google";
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

export const metadata: Metadata = {
  title: "OrbitAI — A smarter first response to every property enquiry",
  description:
    "OrbitAI is a custom Hinglish AI calling agent for real estate teams. Meta & Google Ads leads are saved, called within 30 seconds, qualified, and booked for site visits.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://orbitai.sultanx.dev"),
  openGraph: {
    title: "OrbitAI — A smarter first response to every property enquiry",
    description:
      "Qualify property enquiries in natural Hinglish, send WhatsApp brochures, and track hot leads in one clean owner dashboard.",
    url: "https://orbitai.sultanx.dev",
    images: ["/meta/twitter-card.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "OrbitAI — A smarter first response to every property enquiry",
    description:
      "Qualify property enquiries in natural Hinglish, send WhatsApp brochures, and track hot leads in one clean owner dashboard.",
    images: ["/meta/twitter-card.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${inter.variable} ${geistMono.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-[#06090f] font-sans text-slate-100 antialiased selection:bg-[#FCE9DF] selection:text-[#202310]">
        {children}
      </body>
    </html>
  );
}
