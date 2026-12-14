import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "BARABELLA | Studio Nail Art — Mains & Pieds",
  description:
    "BARABELLA, Votre beauté commence au bout des doigts. Découvrez nos réalisations mains et pieds et réservez votre rendez-vous en ligne.",
  keywords: [
    "BARABELLA",
    "nail art",
    "manucure",
    "pédicure",
    "beauté des mains",
    "beauté des pieds",
    "rendez-vous onglerie",
  ],
  openGraph: {
    title: "BARABELLA | Studio Nail Art — Mains & Pieds",
    description:
      "BARABELLA, Votre beauté commence au bout des doigts. Découvrez nos prestations mains & pieds et réservez votre créneau.",
    type: "website",
    locale: "fr_FR",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-blush-50 text-cocoa-900 antialiased selection:bg-blush-200 selection:text-cocoa-900">
        {children}
      </body>
    </html>
  );
}
