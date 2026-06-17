import sharp from "sharp";
import { NextResponse } from "next/server";
import path from "path";
import fs from "fs";

export async function GET() {
  try {
    const WIDTH = 6000;
    const HEIGHT = 4000;
    const GRID_SIZE = 1000;
    const cellWidth = WIDTH / GRID_SIZE;
    const cellHeight = HEIGHT / GRID_SIZE;

    const svg = `
      <svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
        <rect width="${WIDTH}" height="${HEIGHT}" fill="#FFD700"/>
        ${Array.from({ length: GRID_SIZE + 1 }, (_, i) => `
          <line x1="${i * cellWidth}" y1="0" x2="${i * cellWidth}" y2="${HEIGHT}" 
                stroke="rgba(0,0,0,0.1)" stroke-width="0.5"/>
        `).join("")}
        ${Array.from({ length: GRID_SIZE + 1 }, (_, i) => `
          <line x1="0" y1="${i * cellHeight}" x2="${WIDTH}" y2="${i * cellHeight}" 
                stroke="rgba(0,0,0,0.1)" stroke-width="0.5"/>
        `).join("")}
        <text x="${WIDTH / 2}" y="${HEIGHT / 2 - 40}" 
              font-family="monospace" font-size="120" 
              fill="rgba(0,0,0,0.3)" text-anchor="middle">
          Ominous Ripples
        </text>
        <text x="${WIDTH / 2}" y="${HEIGHT / 2 + 60}" 
              font-family="monospace" font-size="60" 
              fill="rgba(0,0,0,0.2)" text-anchor="middle">
          Shepard Fairey — Placeholder
        </text>
        <text x="${WIDTH / 2}" y="${HEIGHT / 2 + 160}" 
              font-family="monospace" font-size="40" 
              fill="rgba(0,0,0,0.15)" text-anchor="middle">
          1,000,000 cells — 1000 x 1000 grid
        </text>
      </svg>
    `;

    const outputPath = path.join(process.cwd(), "public/artwork/placeholder.jpg");
    
    // Ensure directory exists
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });

    await sharp(Buffer.from(svg))
      .jpeg({ quality: 90 })
      .toFile(outputPath);

    return NextResponse.json({ 
      success: true, 
      message: "Placeholder generated",
      path: "/artwork/placeholder.jpg",
      dimensions: `${WIDTH}x${HEIGHT}`,
      aspectRatio: "3:2"
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate" },
      { status: 500 }
    );
  }
}