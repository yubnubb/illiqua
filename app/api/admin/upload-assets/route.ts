export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { uploadToArweave, arweaveUrl } from "@/lib/arweave";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  try {
    // ── Step 1: Read artwork config from database ─────────────────────────
    // Grid dimensions, cell count, and aspect ratio all come from the
    // artwork record — this route should work for any artwork, not just
    // Ominous Ripples with hardcoded values.
    const db = getSupabaseAdmin();
    const { data: artwork, error: artworkError } = await db
      .from("artwork")
      .select("name, grid_cols, grid_rows, width_inches, height_inches, slug")
      .eq("slug", "ominous-ripples")
      .single();

    if (artworkError || !artwork) {
      throw new Error("Artwork record not found");
    }

    const COLS = artwork.grid_cols ?? 400;
    const ROWS = artwork.grid_rows ?? 250;

    // Canvas dimensions — preserve artwork aspect ratio
    const aspectRatio = (artwork.width_inches ?? 36) / (artwork.height_inches ?? 24);
    const WIDTH = 1440;
    const HEIGHT = Math.round(WIDTH / aspectRatio);
    const CX = WIDTH / 2;
    const CY = HEIGHT / 2;

    // ── Step 2: Generate artwork SVG (placeholder) ────────────────────────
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
      ${Array.from({ length: 20 }, (_, i) =>
        Array.from({ length: 10 }, (_, j) => {
          const x = (i / 19) * WIDTH;
          const y = (j / 9) * HEIGHT;
          return `<circle cx="${x}" cy="${y}" r="3" fill="#f5f0e8" opacity="0.15"/>`;
        }).join("")
      ).join("")}
    </svg>`;

    // ── Step 3: Generate gold mask SVG ────────────────────────────────────
    // The mesh is generated from the artwork's actual grid config (COLS × ROWS)
    // giving each artwork its own unique veil texture matching its cell structure.
    // Fine dark lines on gold create a lattice/mesh effect — as cells are
    // revealed the gold tears away in the exact cell-sized chunks buyers own.
    const cellW = WIDTH / COLS;
    const cellH = HEIGHT / ROWS;

    // Vertical lines
    const verticalLines = Array.from({ length: COLS + 1 }, (_, i) =>
      `<line x1="${(i * cellW).toFixed(2)}" y1="0" x2="${(i * cellW).toFixed(2)}" y2="${HEIGHT}" stroke="rgba(0,0,0,0.15)" stroke-width="0.4"/>`
    ).join("");

    // Horizontal lines
    const horizontalLines = Array.from({ length: ROWS + 1 }, (_, i) =>
      `<line x1="0" y1="${(i * cellH).toFixed(2)}" x2="${WIDTH}" y2="${(i * cellH).toFixed(2)}" stroke="rgba(0,0,0,0.15)" stroke-width="0.4"/>`
    ).join("");

    const goldMaskSvg = `<svg 
      width="${WIDTH}" 
      height="${HEIGHT}"
      viewBox="0 0 ${WIDTH} ${HEIGHT}"
      xmlns="http://www.w3.org/2000/svg">
      <rect width="${WIDTH}" height="${HEIGHT}" fill="#FFD700"/>
      ${verticalLines}
      ${horizontalLines}
    </svg>`;

    // ── Step 4: Upload both to Arweave permanently ────────────────────────
    const [artworkArweaveId, goldMaskArweaveId] = await Promise.all([
      uploadToArweave(
        Buffer.from(artworkSvg, "utf-8"),
        "image/svg+xml",
        {
          "Asset-Type": "Artwork",
          "Artwork-Name": artwork.name,
          "Grid-Cols": String(COLS),
          "Grid-Rows": String(ROWS),
        }
      ),
      uploadToArweave(
        Buffer.from(goldMaskSvg, "utf-8"),
        "image/svg+xml",
        {
          "Asset-Type": "Gold-Mask",
          "Artwork-Name": artwork.name,
          "Grid-Cols": String(COLS),
          "Grid-Rows": String(ROWS),
        }
      ),
    ]);

    // ── Step 5: Save Arweave IDs to Supabase ─────────────────────────────
    const { error: updateError } = await db
      .from("artwork")
      .update({
        arweave_master_url: artworkArweaveId,
        gold_mask_url: goldMaskArweaveId,
      })
      .eq("slug", artwork.slug);

    if (updateError) throw updateError;

    return NextResponse.json({
      success: true,
      artwork: {
        arweaveId: artworkArweaveId,
        arweaveUrl: arweaveUrl(artworkArweaveId),
      },
      goldMask: {
        arweaveId: goldMaskArweaveId,
        arweaveUrl: arweaveUrl(goldMaskArweaveId),
      },
      gridConfig: {
        cols: COLS,
        rows: ROWS,
        totalCells: COLS * ROWS,
        canvasWidth: WIDTH,
        canvasHeight: HEIGHT,
      },
      message: `Assets uploaded to Arweave and saved to Supabase for ${artwork.name} (${COLS}×${ROWS} grid)`,
    });

  } catch (error) {
    console.error("Upload assets error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to upload" },
      { status: 500 }
    );
  }
}