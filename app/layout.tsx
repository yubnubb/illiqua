import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";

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
  title: "Illiqua — Charitable Crowdfunding Through Art Donations",
  description: isTestnet
    ? "A digital participation certificate on the XRP Ledger."
    : "A signed original artwork, funded for charity on the XRP Ledger. One hundred thousand certificates. One print. One ledger.",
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
        <Footer />
      </body>
    </html>
  );
}