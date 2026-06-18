import { NextResponse } from "next/server";

export async function GET() {
  try {
    // 16:9 HDTV canvas
    const SCREEN_WIDTH = 1920;
    const SCREEN_HEIGHT = 1080;

    // 3:2 artwork fitted inside 16:9 screen
    const ARTWORK_WIDTH = 1440;
    const ARTWORK_HEIGHT = 960;

    // Center the artwork on screen
    const OFFSET_X = (SCREEN_WIDTH - ARTWORK_WIDTH) / 2; // 240px each side
    const OFFSET_Y = (SCREEN_HEIGHT - ARTWORK_HEIGHT) / 2; // 60px top and bottom

    // Grid
    const GRID_SIZE = 1000;
    const cellWidth = ARTWORK_WIDTH / GRID_SIZE;
    const cellHeight = ARTWORK_HEIGHT / GRID_SIZE;

    const gridLines = [
      ...Array.from({ length: GRID_SIZE + 1 }, (_, i) =>
        `<line 
          x1="${OFFSET_X + i * cellWidth}" y1="${OFFSET_Y}" 
          x2="${OFFSET_X + i * cellWidth}" y2="${OFFSET_Y + ARTWORK_HEIGHT}" 
          stroke="rgba(0,0,0,0.15)" stroke-width="0.5"/>`
      ),
      ...Array.from({ length: GRID_SIZE + 1 }, (_, i) =>
        `<line 
          x1="${OFFSET_X}" y1="${OFFSET_Y + i * cellHeight}" 
          x2="${OFFSET_X + ARTWORK_WIDTH}" y2="${OFFSET_Y + i * cellHeight}" 
          stroke="rgba(0,0,0,0.15)" stroke-width="0.5"/>`
      ),
    ].join("");

    const svg = `<svg 
      width="${SCREEN_WIDTH}" 
      height="${SCREEN_HEIGHT}" 
      viewBox="0 0 ${SCREEN_WIDTH} ${SCREEN_HEIGHT}"
      xmlns="http://www.w3.org/2000/svg">

      <!-- Screen background - dark gallery wall -->
      <rect width="${SCREEN_WIDTH}" height="${SCREEN_HEIGHT}" fill="#0a0a08"/>

      <!-- Left bar label -->
      <text 
        x="${OFFSET_X / 2}" 
        y="${SCREEN_HEIGHT / 2}" 
        font-family="monospace" 
        font-size="11" 
        fill="rgba(255,255,255,0.15)" 
        text-anchor="middle"
        writing-mode="tb">
        ILLIQUA · PATINA PROTOCOL
      </text>

      <!-- Right bar label -->
      <text 
        x="${SCREEN_WIDTH - OFFSET_X / 2}" 
        y="${SCREEN_HEIGHT / 2}" 
        font-family="monospace" 
        font-size="11" 
        fill="rgba(255,255,255,0.15)" 
        text-anchor="middle"
        writing-mode="tb">
        ILLIQUA · PATINA PROTOCOL
      </text>

      <!-- Artwork area - gold background -->
      <rect 
        x="${OFFSET_X}" 
        y="${OFFSET_Y}" 
        width="${ARTWORK_WIDTH}" 
        height="${ARTWORK_HEIGHT}" 
        fill="#FFD700"/>

      <!-- Grid overlay -->
      ${gridLines}

      <!-- Artwork border -->
      <rect 
        x="${OFFSET_X}" 
        y="${OFFSET_Y}" 
        width="${ARTWORK_WIDTH}" 
        height="${ARTWORK_HEIGHT}" 
        fill="none" 
        stroke="rgba(0,0,0,0.3)" 
        stroke-width="1"/>

      <!-- Center text -->
      <text 
        x="${OFFSET_X + ARTWORK_WIDTH / 2}" 
        y="${OFFSET_Y + ARTWORK_HEIGHT / 2 - 60}" 
        font-family="monospace" 
        font-size="48" 
        fill="rgba(0,0,0,0.25)" 
        text-anchor="middle">
        Ominous Ripples
      </text>

      <text 
        x="${OFFSET_X + ARTWORK_WIDTH / 2}" 
        y="${OFFSET_Y + ARTWORK_HEIGHT / 2 + 10}" 
        font-family="monospace" 
        font-size="24" 
        fill="rgba(0,0,0,0.18)" 
        text-anchor="middle">
        Shepard Fairey — Placeholder
      </text>

      <text 
        x="${OFFSET_X + ARTWORK_WIDTH / 2}" 
        y="${OFFSET_Y + ARTWORK_HEIGHT / 2 + 50}" 
        font-family="monospace" 
        font-size="16" 
        fill="rgba(0,0,0,0.15)" 
        text-anchor="middle">
        1,000,000 cells · 1000 × 1000 grid · 3:2 ratio
      </text>

      <!-- Bottom info bar -->
      <text 
        x="${OFFSET_X}" 
        y="${OFFSET_Y + ARTWORK_HEIGHT + 40}" 
        font-family="monospace" 
        font-size="11" 
        fill="rgba(255,255,255,0.2)">
        OMINOUS RIPPLES · SHEPARD FAIREY · ED. 1/500 · SIGNED ORIGINAL
      </text>

      <text 
        x="${OFFSET_X + ARTWORK_WIDTH}" 
        y="${OFFSET_Y + ARTWORK_HEIGHT + 40}" 
        font-family="monospace" 
        font-size="11" 
        fill="rgba(255,255,255,0.2)" 
        text-anchor="end">
        PATINA PROTOCOL · XRP LEDGER · ILLIQUA.ART
      </text>

    </svg>`;

    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "no-store",
      },
    });

  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed" },
      { status: 500 }
    );
  }
}