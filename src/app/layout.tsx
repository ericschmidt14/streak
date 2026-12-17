import AmbientBackground from "@/components/AmbientBackground";
import Providers from "@/components/Providers";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { appleStartupImages } from "@/lib/splash";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "streak",
  description:
    "streak noun [C] (SERIES) – something that happens or is done over a period of time without a break.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "streak",
    startupImage: appleStartupImages,
  },
  icons: { apple: "/icons/icon-192x192.png" },
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#080908",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-mantine-color-scheme="dark"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
    >
      <body className="min-h-dvh antialiased">
        <Providers>
          <AmbientBackground />
          {children}
        </Providers>
      </body>
    </html>
  );
}
