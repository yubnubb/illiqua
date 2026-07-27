import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["300", "400"],
  variable: "--font-dm-mono",
});

const isTestnet = process.env.NEXT_PUBLIC_XRPL_NETWORK?.includes("altnet");

export const metadata: Metadata = {
  title: "Illiqua — Own a piece of Art History",
  description: isTestnet
    ? "A tokenized artwork certificate on the XRP Ledger."
    : "A signed Shepard Fairey original, tokenized for charity on the XRP Ledger. One hundred thousand certificates. One print. One ledger.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmMono.variable}`}>
      <body className="antialiased">
        <Navbar />
        {children}
      </body>
    </html>
  );
}