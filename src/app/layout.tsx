import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Orbit AI — Real Estate Hinglish Voice AI Agent",
  description:
    "Call every Meta Lead Ad and property enquiry in natural Hinglish within 30 seconds, score hot leads, and book site visits automatically.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://orbitai.sultanx.dev"),
  openGraph: {
    title: "Orbit AI — Real Estate Hinglish Voice AI Agent",
    description:
      "Qualify property enquiries in natural Hinglish, send WhatsApp brochures, and track hot leads in one clean owner dashboard.",
    url: "https://orbitai.sultanx.dev",
    images: ["/meta/twitter-card.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Orbit AI — Real Estate Hinglish Voice AI Agent",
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
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
