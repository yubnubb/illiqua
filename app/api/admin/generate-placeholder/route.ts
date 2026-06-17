import { NextResponse } from "next/server";

export async function GET() {
  try {
    const WIDTH = 6000;
    const HEIGHT = 4000;
    const GRID_SIZE = 100;

    const cellWidth = WIDTH / GRID_SIZE;
    const cellHeight = HEIGHT / GRID_SIZE;

    const gridLines = [
      ...Array.from({ length: GRID_SIZE + 1 }, (_, i) =>
        `<line x1="${i * cellWidth}" y1="0" x2="${i * cellWidth}" y2="${HEIGHT}" stroke="rgba(0,0,0,0.1)" stroke-width="2"/>`
      ),
      ...Array.from({ length: GRID_SIZE + 1 }, (_, i) =>
        `<line x1="0" y1="${i * cellHeight}" x2="${WIDTH}" y2="${i * cellHeight}" stroke="rgba(0,0,0,0.1)" stroke-width="2"/>`
      ),
    ].join("");

    const svg = `<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${WIDTH}" height="${HEIGHT}" fill="#FFD700"/>
      ${gridLines}
      <text x="${WIDTH / 2}" y="${HEIGHT / 2 - 80}" font-family="monospace" font-size="120" fill="rgba(0,0,0,0.3)" text-anchor="middle">Ominous Ripples</text>
      <text x="${WIDTH / 2}" y="${HEIGHT / 2 + 60}" font-family="monospace" font-size="60" fill="rgba(0,0,0,0.2)" text-anchor="middle">Shepard Fairey — Placeholder</text>
      <text x="${WIDTH / 2}" y="${HEIGHT / 2 + 160}" font-family="monospace" font-size="40" fill="rgba(0,0,0,0.15)" text-anchor="middle">1,000,000 cells — 1000 x 1000 grid</text>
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