import type { Metadata } from "next";
import { Anton, Fraunces, Geist, Geist_Mono, Libre_Bodoni, Pacifico, Reem_Kufi } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const heroSerif = Libre_Bodoni({
  variable: "--font-hero-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const logoScript = Pacifico({
  variable: "--font-logo",
  subsets: ["latin"],
  weight: "400",
});

const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

const reemKufi = Reem_Kufi({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: "600",
});

export const metadata: Metadata = {
  title: "Fragrant Reviews",
  description: "Stay cool. Smell great.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${heroSerif.variable} ${logoScript.variable} ${anton.variable} ${fraunces.variable} ${reemKufi.variable} flex min-h-dvh flex-col antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
