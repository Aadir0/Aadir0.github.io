import type { Metadata } from "next";
import { Outfit, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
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

export const metadata: Metadata = {
  title: "Aadi (Aaditya Raj Singh) — Indie Game Developer",
  description:
    "Portfolio of Aadi (Aaditya Raj Singh) — Computer Science student & Indie Game Developer crafting worlds in Unity and C#.",
  keywords: [
    "Aaditya Raj Singh",
    "Aadi",
    "Game Developer",
    "Unity",
    "C#",
    "Indie Games",
    "SRM University-AP",
    "GDAI",
  ],
  authors: [{ name: "Aaditya Raj Singh" }],
  openGraph: {
    title: "Aadi — Indie Game Developer",
    description:
      "Computer Science student building playful worlds, strange mechanics, and memorable experiences.",
    type: "website",
    url: "https://cholebhature.me",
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
      className={`${outfit.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-black text-white font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
