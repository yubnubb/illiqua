export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { uploadFileToPinata } from "@/lib/pinata";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET() {
  try {
    const WIDTH = 1440;
    const HEIGHT = 960;
    const CX = WIDTH / 2;
    const CY = HEIGHT / 2;

    // ── Step 1: Generate artwork SVG ──────────────────────────────────────
    const maxRadius = Math.sqrt(CX * CX + CY * CY);
    const ringCount = 40;
    const ringSpacing = maxRadius / ringCount;
    const colors = ["#1a1a1a", "#c8102e", "#f5f0e8", "#c8102e", "#1a1a1a"];

    const rings = Array.from({ length: ringCount }, (_, i) => {
      const radius = maxRadius - i * ringSpacing;
      const color = colors[i % colors.length];
      return `<circle cx="${CX}" cy="${CY}" r="${radius}" fill="${color}"/>`;
    }).join("");

    const artworkSvg = `<svg 
      width="${WIDTH}" 
      height="${HEIGHT}" 
      viewBox="0 0 ${WIDTH} ${HEIGHT}"
      xmlns="http://www.w3.org/2000/svg">
      <rect width="${WIDTH}" height="${HEIGHT}" fill="#1a1a1a"/>
      ${rings}
      <text x="${CX}" y="${CY - 60}" 
        font-family="Impact, sans-serif" font-size="180" font-weight="900"
        fill="#f5f0e8" text-anchor="middle" opacity="0.95" letter-spacing="-4">
        OMINOUS
      </text>
      <text x="${CX}" y="${CY + 120}" 
        font-family="Impact, sans-serif" font-size="180" font-weight="900"
        fill="#c8102e" text-anchor="middle" opacity="0.95" letter-spacing="-4">
        RIPPLES
      </text>
      ${Array.from({ length: 20 }, (_, i) =>
        Array.from({ length: 10 }, (_, j) => {
          const x = (i / 19) * WIDTH;
          const y = (j / 9) * HEIGHT;
          return `<circle cx="${x}" cy="${y}" r="3" fill="#f5f0e8" opacity="0.15"/>`;
        }).join("")
      ).join("")}
    </svg>`;

    // ── Step 2: Generate gold mask SVG ────────────────────────────────────
    const GRID_SIZE = 1000;
    const cellW = WIDTH / GRID_SIZE;
    const cellH = HEIGHT / GRID_SIZE;

    const gridLines = [
      ...Array.from({ length: GRID_SIZE + 1 }, (_, i) =>
        `<line x1="${i * cellW}" y1="0" x2="${i * cellW}" y2="${HEIGHT}" stroke="rgba(0,0,0,0.12)" stroke-width="0.3"/>`
      ),
      ...Array.from({ length: GRID_SIZE + 1 }, (_, i) =>
        `<line x1="0" y1="${i * cellH}" x2="${WIDTH}" y2="${i * cellH}" stroke="rgba(0,0,0,0.12)" stroke-width="0.3"/>`
      ),
    ].join("");

    const goldMaskSvg = `<svg 
      width="${WIDTH}" 
      height="${HEIGHT}"
      viewBox="0 0 ${WIDTH} ${HEIGHT}"
      xmlns="http://www.w3.org/2000/svg">
      <rect width="${WIDTH}" height="${HEIGHT}" fill="#FFD700"/>
      ${gridLines}
    </svg>`;

    // ── Step 3: Upload both to Pinata ─────────────────────────────────────
    const [artworkHash, goldMaskHash] = await Promise.all([
      uploadFileToPinata(
        Buffer.from(artworkSvg, "utf-8"),
        "ominous-ripples-artwork.svg",
        "image/svg+xml"
      ),
      uploadFileToPinata(
        Buffer.from(goldMaskSvg, "utf-8"),
        "ominous-ripples-gold-mask.svg",
        "image/svg+xml"
      ),
    ]);

    // ── Step 4: Save hashes to Supabase ───────────────────────────────────
    const { error } = await supabaseAdmin
      .from("artwork")
      .update({
        ipfs_master_url: artworkHash,
        // Store gold mask hash in gallery_name field temporarily
        // We'll add a proper column later
        gallery_name: `gold_mask:${goldMaskHash}`,
      })
      .eq("name", "Ominous Ripples");

    if (error) throw error;

    return NextResponse.json({
      success: true,
      artwork: {
        ipfsHash: artworkHash,
        ipfsUrl: `https://gateway.pinata.cloud/ipfs/${artworkHash}`,
      },
      goldMask: {
        ipfsHash: goldMaskHash,
        ipfsUrl: `https://gateway.pinata.cloud/ipfs/${goldMaskHash}`,
      },
      message: "Both assets uploaded to IPFS and saved to Supabase",
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to upload" },
      { status: 500 }
    );
  }
}