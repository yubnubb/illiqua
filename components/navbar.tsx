"use client";

import { usePathname } from "next/navigation";

const MONO = { fontFamily: "'DM Mono', monospace" };

export default function Navbar() {
  const pathname = usePathname();

  // Gallery is a deliberately full-bleed, edge-to-edge kiosk view — no chrome.
  if (pathname?.startsWith("/gallery")) return null;

  return (
    <nav className="relative z-20 flex items-center justify-between px-6 md:px-10 py-9">
      <a
        href="/"
        style={MONO}
        className="text-[13px] tracking-[0.18em] text-white/90 uppercase hover:text-white/60 transition-colors"
      >
        Illiqua
      </a>
      <div className="hidden md:flex items-center gap-8">
        <a href="/#how-it-works" style={MONO} className="text-[10px] tracking-[0.18em] text-white/35 uppercase hover:text-white/70 transition-colors">How it works</a>
        <a href="/#mission" style={MONO} className="text-[10px] tracking-[0.18em] text-white/35 uppercase hover:text-white/70 transition-colors">Mission</a>
        <a href="/offerings" style={MONO} className="text-[10px] tracking-[0.18em] text-white/35 uppercase hover:text-white/70 transition-colors">Offerings</a>
        <a href="/gallery" style={MONO} className="text-[10px] tracking-[0.18em] text-white/35 uppercase hover:text-white/70 transition-colors">Gallery</a>
        <a href="/getting-started" style={MONO} className="text-[10px] tracking-[0.18em] text-white/35 uppercase hover:text-white/70 transition-colors">New to Crypto?</a>
        <a href="/account" style={MONO} className="text-[10px] tracking-[0.18em] text-white/35 uppercase hover:text-white/70 transition-colors">My Collection</a>
        <a href="https://patinaprotocol.com" target="_blank" rel="noopener noreferrer" style={MONO} className="text-[10px] tracking-[0.18em] text-[#FFD700]/50 uppercase hover:text-[#FFD700]/80 transition-colors">
          Patina Protocol ↗
        </a>
      </div>
    </nav>
  );
}
