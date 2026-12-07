import type { Metadata } from "next";
import {
  Outfit,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Caveat,
  Patrick_Hand,
} from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-hand-heading",
  display: "swap",
});

const patrickHand = Patrick_Hand({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-hand-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aaditya Raj Singh — Game Developer Portfolio",
  description:
    "Computer Science student & Indie Game Developer crafting worlds in Unity and C#. Building tactile movement, systemic mechanics, and memorable experiences.",
  keywords: [
    "Aaditya Raj Singh",
    "Aadi",
    "Game Developer",
    "Unity",
    "C#",
    "Indie Games",
    "SRM University-AP",
    "GDAI",
    "Game Jam",
    "Gameplay Programming",
  ],
  authors: [{ name: "Aaditya Raj Singh" }],
  creator: "Aaditya Raj Singh",
  publisher: "Aaditya Raj Singh",
  openGraph: {
    title: "Aaditya Raj Singh — Game Developer Portfolio",
    description:
      "Computer Science student building playful worlds, strange mechanics, and memorable experiences in Unity and C#.",
    type: "website",
    url: "https://cholebhature.me",
    siteName: "Aaditya Raj Singh Portfolio",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aaditya Raj Singh — Game Developer",
    description: "Indie game developer crafting worlds in Unity and C#.",
  },
  robots: {
    index: true,
    follow: true,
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
      className={`${outfit.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} ${caveat.variable} ${patrickHand.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://api.github.com" />
        <link rel="preconnect" href="https://github-contributions-api.jogruber.de" />
        <link rel="preconnect" href="https://alfa-leetcode-api.onrender.com" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#141812" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </head>
      <body className="min-h-screen bg-black text-white font-sans antialiased relative">
        {children}
      </body>
    </html>
  );
}