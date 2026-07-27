"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

const MONO = { fontFamily: "'DM Mono', monospace" };

const LINKS = [
  { href: "/offerings", label: "Offerings" },
  { href: "/about", label: "About" },
  { href: "/roadmap", label: "Roadmap" },
];

const TRAILING_LINKS = [
  { href: "/getting-started", label: "New to Digital Assets?" },
  { href: "/account", label: "My Collection" },
  { href: "/contact", label: "Contact" },
];

const GALLERY_ITEMS = [
  { href: "/gallery", label: "Ominous Ripples" },
];

function NavLink({
  href,
  label,
  pathname,
}: {
  href: string;
  label: string;
  pathname: string | null;
}) {
  const isActive = pathname === href;
  return (
    <a
      href={href}
      className={`text-[11px] tracking-[0.15em] uppercase transition-colors ${
        isActive
          ? "text-[#FFD700] border-b border-[#FFD700]"
          : "text-white/60 hover:text-white/90"
      }`}
    >
      {label}
    </a>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [galleryOpen, setGalleryOpen] = useState(false);

  // Gallery is a deliberately full-bleed, edge-to-edge kiosk view — no chrome.
  if (pathname?.startsWith("/gallery")) return null;

  const isGalleryActive = pathname?.startsWith("/gallery") ?? false;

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
        {LINKS.map((link) => (
          <NavLink key={link.href} href={link.href} label={link.label} pathname={pathname} />
        ))}

        <div
          className="relative"
          onMouseEnter={() => setGalleryOpen(true)}
          onMouseLeave={() => setGalleryOpen(false)}
        >
          <button
            type="button"
            onClick={() => setGalleryOpen((open) => !open)}
            className={`text-[11px] tracking-[0.15em] uppercase transition-colors cursor-pointer ${
              isGalleryActive
                ? "text-[#FFD700] border-b border-[#FFD700]"
                : "text-white/60 hover:text-white/90"
            }`}
          >
            Gallery <span className="text-white/30">↓</span>
          </button>

          {galleryOpen && (
            <div className="absolute top-full left-0 bg-[#0a0a08] border border-white/10 rounded-[2px] py-2 min-w-[160px]">
              {GALLERY_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setGalleryOpen(false)}
                  className="block px-4 py-2 text-[11px] tracking-[0.1em] uppercase text-white/60 hover:text-white/90 hover:bg-white/[0.03] transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>
          )}
        </div>

        {TRAILING_LINKS.map((link) => (
          <NavLink key={link.href} href={link.href} label={link.label} pathname={pathname} />
        ))}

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
