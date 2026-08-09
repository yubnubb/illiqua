"use client";

import { usePathname } from "next/navigation";

const MONO = { fontFamily: "'DM Mono', monospace" };

const FOOTER_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/imprint", label: "Imprint" },
  { href: "/rights", label: "Rights" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export default function Footer() {
  const pathname = usePathname();

  // Gallery is a deliberately full-bleed, edge-to-edge kiosk view — no chrome.
  if (pathname?.startsWith("/gallery")) return null;

  return (
    <footer
      style={MONO}
      className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 px-6 md:px-10 py-6 bg-[#0a0a08] border-t border-white/10"
    >
      {FOOTER_LINKS.map((link, i) => (
        <span key={link.href} className="flex items-center gap-x-2">
          {i > 0 && <span className="text-white/15 text-[11px]">·</span>}
          <a
            href={link.href}
            className="text-[11px] tracking-[0.15em] uppercase text-white/40 hover:text-white/70 transition-colors"
          >
            {link.label}
          </a>
        </span>
      ))}
    </footer>
  );
}
