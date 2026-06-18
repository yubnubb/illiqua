import { NextResponse } from "next/server";

export async function GET() {
  try {
    const WIDTH = 1440;
    const HEIGHT = 960;
    const CX = WIDTH / 2;
    const CY = HEIGHT / 2;

    // Generate concentric ripple circles — Fairey-esque bold graphic style
    const maxRadius = Math.sqrt(CX * CX + CY * CY);
    const ringCount = 40;
    const ringSpacing = maxRadius / ringCount;

    // Color palette — Fairey inspired red, black, cream
    const colors = ["#1a1a1a", "#c8102e", "#f5f0e8", "#c8102e", "#1a1a1a"];

    const rings = Array.from({ length: ringCount }, (_, i) => {
      const radius = maxRadius - i * ringSpacing;
      const color = colors[i % colors.length];
      return `<circle cx="${CX}" cy="${CY}" r="${radius}" fill="${color}"/>`;
    }).join("");

    // Bold typography overlay — Fairey always has text
    const svg = `<svg 
      width="${WIDTH}" 
      height="${HEIGHT}" 
      viewBox="0 0 ${WIDTH} ${HEIGHT}"
      xmlns="http://www.w3.org/2000/svg">
      
      <!-- Background -->
      <rect width="${WIDTH}" height="${HEIGHT}" fill="#1a1a1a"/>
      
      <!-- Concentric ripple rings -->
      ${rings}
      
      <!-- Bold text overlay -->
      <text 
        x="${CX}" y="${CY - 60}" 
        font-family="Impact, sans-serif" 
        font-size="180" 
        font-weight="900"
        fill="#f5f0e8" 
        text-anchor="middle"
        opacity="0.95"
        letter-spacing="-4">
        OMINOUS
      </text>
      <text 
        x="${CX}" y="${CY + 120}" 
        font-family="Impact, sans-serif" 
        font-size="180" 
        font-weight="900"
        fill="#c8102e" 
        text-anchor="middle"
        opacity="0.95"
        letter-spacing="-4">
        RIPPLES
      </text>

      <!-- Halftone dot border effect -->
      ${Array.from({ length: 20 }, (_, i) =>
        Array.from({ length: 10 }, (_, j) => {
          const x = (i / 19) * WIDTH;
          const y = (j / 9) * HEIGHT;
          return `<circle cx="${x}" cy="${y}" r="3" fill="#f5f0e8" opacity="0.15"/>`;
        }).join("")
      ).join("")}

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