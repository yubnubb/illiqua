"use client";

import { usePathname } from "next/navigation";

const MONO = { fontFamily: "'DM Mono', monospace" };

const LINKS = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#mission", label: "Mission" },
  { href: "/offerings", label: "Offerings" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/about", label: "About" },
  { href: "/gallery", label: "Gallery" },
  { href: "/getting-started", label: "New to Crypto?" },
  { href: "/account", label: "My Collection" },
];

export default function Navbar() {
  const pathname = usePathname();

  // Gallery is a deliberately full-bleed, edge-to-edge kiosk view — no chrome.
  if (pathname?.startsWith("/gallery")) return null;

  return (
    <nav
      style={MONO}
      className="relative z-20 flex items-center justify-between px-6 md:px-10 py-9 bg-[#0a0a08] border-b border-white/10"
    >
      <a
        href="/"
        className="text-[13px] tracking-[0.18em] text-white/90 uppercase hover:text-white/60 transition-colors"
      >
        Illiqua
      </a>
      <div className="hidden md:flex items-center gap-8">
        {LINKS.map((link) => {
          const isActive = pathname === link.href;
          return (
            <a
              key={link.href}
              href={link.href}
              className={`text-[11px] tracking-[0.15em] uppercase transition-colors ${
                isActive
                  ? "text-[#FFD700] border-b border-[#FFD700]"
                  : "text-white/60 hover:text-white/90"
              }`}
            >
              {link.label}
            </a>
          );
        })}
        <a
          href="https://patinaprotocol.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] tracking-[0.15em] text-[#FFD700]/50 uppercase hover:text-[#FFD700]/80 transition-colors"
        >
          Patina Protocol ↗
        </a>
      </div>
    </nav>
  );
}
