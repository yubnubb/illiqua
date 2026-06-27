// Generates a unique, fully self-contained certificate image for each minted cell
// using Next.js's built-in ImageResponse (next/og), backed by Satori + resvg.
//
// v2 — No artwork image embedded (copyright clearance pending).
// Central visual is an abstract gold grid reveal motif: a 9×7 grid of cells
// with the buyer's cell highlighted in solid gold, surrounding cells dimly lit,
// conveying their exact position inside the 100,000-cell artwork grid.
//
// Brand fonts (Cormorant Garamond + DM Mono) are fetched from Google Fonts at
// request time and passed explicitly — next/og's default Noto Sans doesn't
// match the site's typography.

import { ImageResponse } from "next/og";

const WIDTH = 1080;
const HEIGHT = 1540;

const MONO = "DM Mono";
const SERIF = "Cormorant Garamond";

// Grid motif dimensions
const GRID_COLS = 9;
const GRID_ROWS = 7;
// The buyer's cell sits at the centre of the motif
const CENTER_COL = Math.floor(GRID_COLS / 2); // 4
const CENTER_ROW = Math.floor(GRID_ROWS / 2); // 3

const CELL_SIZE = 72;   // px — each cell square
const CELL_GAP  = 6;    // px — gap between cells

// Colour helpers
const GOLD        = "#FFD700";
const GOLD_DIM    = "rgba(255,215,0,0.18)";
const GOLD_MID    = "rgba(255,215,0,0.45)";
const GOLD_BORDER = "rgba(255,215,0,0.55)";
const CREAM       = "#f5f0e8";
const BG          = "#0a0a08";

// Fetch a Google Font's actual TTF bytes for a given weight/style.
async function loadGoogleFont(
  family: string,
  weight: number,
  italic = false
): Promise<ArrayBuffer> {
  const styleParam = italic ? "1" : "0";
  const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(
    family
  )}:ital,wght@${styleParam},${weight}&display=swap`;

  const cssRes = await fetch(cssUrl, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    },
  });
  const css = await cssRes.text();

  const fontUrlMatch = css.match(/src: url\(([^)]+)\)/);
  if (!fontUrlMatch) {
    throw new Error(`Could not find font URL for ${family} ${weight}`);
  }

  const fontRes = await fetch(fontUrlMatch[1]);
  return fontRes.arrayBuffer();
}

// Determine visual style for a cell in the motif based on distance from centre.
// Returns inline style object for the cell div.
function cellStyle(col: number, row: number): React.CSSProperties {
  const dc = col - CENTER_COL;
  const dr = row - CENTER_ROW;
  const dist = Math.max(Math.abs(dc), Math.abs(dr)); // Chebyshev distance

  if (dist === 0) {
    // The buyer's cell — solid gold fill
    return {
      width: CELL_SIZE,
      height: CELL_SIZE,
      backgroundColor: GOLD,
      border: `2px solid ${GOLD}`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    };
  }

  if (dist === 1) {
    // Adjacent ring — slightly lit
    return {
      width: CELL_SIZE,
      height: CELL_SIZE,
      backgroundColor: "rgba(255,215,0,0.08)",
      border: `1.5px solid ${GOLD_MID}`,
      display: "flex",
    };
  }

  if (dist === 2) {
    return {
      width: CELL_SIZE,
      height: CELL_SIZE,
      backgroundColor: "rgba(255,215,0,0.04)",
      border: `1px solid rgba(255,215,0,0.28)`,
      display: "flex",
    };
  }

  // Outer cells — barely visible
  return {
    width: CELL_SIZE,
    height: CELL_SIZE,
    backgroundColor: "rgba(255,215,0,0.02)",
    border: `1px solid rgba(255,215,0,0.14)`,
    display: "flex",
  };
}

export async function buildCertificateImage(
  cellNumber: number,
  gridX: number,
  gridY: number,
  // artworkDataUri removed — kept as optional param so callers don't break
  _artworkDataUri?: string,
  totalSupply: number = 100000,
  gridSize: number = 400,
  gridRows: number = 250,
  artworkName: string = "Ominous Ripples",
  artistName: string = "Shepard Fairey",
  editionNumber: number = 373,
  editionSize: number = 500
): Promise<Buffer> {
  const paddedNumber  = cellNumber.toString().padStart(6, "0");
  const ownershipPct  = (100 / totalSupply).toFixed(3);
  const issuedDate    = new Date().toISOString().split("T")[0];

  const [monoRegular, monoMedium, serifItalic] = await Promise.all([
    loadGoogleFont(MONO, 400),
    loadGoogleFont(MONO, 500),
    loadGoogleFont(SERIF, 400, true),
  ]);

  // Build the grid rows as an array so JSX stays readable
  const gridMotif = Array.from({ length: GRID_ROWS }, (_, row) =>
    Array.from({ length: GRID_COLS }, (_, col) => ({ row, col }))
  );

  const gridTotalWidth  = GRID_COLS * CELL_SIZE + (GRID_COLS - 1) * CELL_GAP;
  const gridTotalHeight = GRID_ROWS * CELL_SIZE + (GRID_ROWS - 1) * CELL_GAP;

  const imageResponse = new ImageResponse(
    (
      <div
        style={{
          width: WIDTH,
          height: HEIGHT,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          backgroundColor: BG,
          position: "relative",
          fontFamily: MONO,
        }}
      >
        {/* ── Outer gold border frame ── */}
        <div
          style={{
            position: "absolute",
            top: 40,
            left: 40,
            width: 1000,
            height: 1460,
            border: `2px solid ${GOLD_BORDER}`,
            display: "flex",
          }}
        />

        {/* ── Corner accents (top-left / top-right / bottom-left / bottom-right) ── */}
        {/* Top-left */}
        <div style={{ position: "absolute", top: 56, left: 56, width: 40, height: 40,
          borderTop: `1px solid ${GOLD}`, borderLeft: `1px solid ${GOLD}`, display: "flex" }} />
        {/* Top-right */}
        <div style={{ position: "absolute", top: 56, right: 56, width: 40, height: 40,
          borderTop: `1px solid ${GOLD}`, borderRight: `1px solid ${GOLD}`, display: "flex" }} />
        {/* Bottom-left */}
        <div style={{ position: "absolute", bottom: 56, left: 56, width: 40, height: 40,
          borderBottom: `1px solid ${GOLD}`, borderLeft: `1px solid ${GOLD}`, display: "flex" }} />
        {/* Bottom-right */}
        <div style={{ position: "absolute", bottom: 56, right: 56, width: 40, height: 40,
          borderBottom: `1px solid ${GOLD}`, borderRight: `1px solid ${GOLD}`, display: "flex" }} />

        {/* ── Header ── */}
        <div style={{ display: "flex", marginTop: 100, fontSize: 26, letterSpacing: 8, color: "rgba(255,215,0,0.85)" }}>
          ILLIQUA
        </div>
        <div style={{ display: "flex", marginTop: 10, fontSize: 22, letterSpacing: 4, color: "rgba(255,255,255,0.30)" }}>
          PATINA PROTOCOL · XRP LEDGER
        </div>

        {/* Rule */}
        <div style={{ display: "flex", width: 180, height: 1, backgroundColor: "rgba(255,255,255,0.12)", marginTop: 32 }} />

        {/* ── Artwork title ── */}
        <div
          style={{
            display: "flex",
            marginTop: 32,
            fontSize: 62,
            fontStyle: "italic",
            fontFamily: SERIF,
            color: CREAM,
          }}
        >
          {artworkName}
        </div>
        <div style={{ display: "flex", marginTop: 12, fontSize: 19, letterSpacing: 2, color: "rgba(255,255,255,0.38)" }}>
          {artistName.toUpperCase()} · EDITION {editionNumber} OF {editionSize} · SIGNED ORIGINAL
        </div>

        {/* ── Gold grid reveal motif ── */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: CELL_GAP,
            marginTop: 60,
            // Subtle glow behind the grid
            boxShadow: `0 0 80px 20px rgba(255,215,0,0.07)`,
          }}
        >
          {gridMotif.map((rowCells, rowIdx) => (
            <div
              key={rowIdx}
              style={{ display: "flex", flexDirection: "row", gap: CELL_GAP }}
            >
              {rowCells.map(({ col }) => (
                <div key={col} style={cellStyle(col, rowIdx)}>
                  {/* Inner tick mark on the highlighted cell only */}
                  {col === CENTER_COL && rowIdx === CENTER_ROW && (
                    <div
                      style={{
                        display: "flex",
                        width: 12,
                        height: 12,
                        backgroundColor: "#0a0a08",
                        borderRadius: 0,
                        opacity: 0.5,
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Grid caption */}
        <div style={{ display: "flex", marginTop: 22, fontSize: 17, letterSpacing: 2, color: "rgba(255,215,0,0.45)" }}>
          YOUR POSITION IN THE GRID · {totalSupply.toLocaleString()} CELLS
        </div>

        {/* Rule */}
        <div style={{ display: "flex", width: 600, height: 1, backgroundColor: "rgba(255,255,255,0.08)", marginTop: 52 }} />

        {/* ── Certificate label ── */}
        <div style={{ display: "flex", marginTop: 42, fontSize: 22, letterSpacing: 3, color: "rgba(255,255,255,0.45)" }}>
          CERTIFICATE OF FRACTIONAL OWNERSHIP
        </div>

        {/* Cell number */}
        <div
          style={{
            display: "flex",
            marginTop: 22,
            fontSize: 48,
            fontWeight: 500,
            fontFamily: MONO,
            color: "rgba(255,255,255,0.92)",
            letterSpacing: 2,
          }}
        >
          CELL #{paddedNumber}
        </div>

        {/* Grid position */}
        <div style={{ display: "flex", marginTop: 10, fontSize: 22, letterSpacing: 2, color: "rgba(255,215,0,0.60)" }}>
          GRID POSITION {gridX}, {gridY} OF {gridSize} × {gridRows}
        </div>

        {/* Rule */}
        <div style={{ display: "flex", width: 700, height: 1, backgroundColor: "rgba(255,255,255,0.08)", marginTop: 48 }} />

        {/* ── Stats table ── */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 700,
            marginTop: 36,
            gap: 28,
          }}
        >
          {[
            { label: "OWNERSHIP",    value: `${ownershipPct}%` },
            { label: "TOTAL SUPPLY", value: totalSupply.toLocaleString() },
            { label: "ISSUED",       value: issuedDate },
          ].map(({ label, value }) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between" }}>
              <div style={{ display: "flex", fontSize: 20, letterSpacing: 1.5, color: "rgba(255,255,255,0.28)" }}>
                {label}
              </div>
              <div style={{ display: "flex", fontSize: 22, color: "rgba(255,255,255,0.65)" }}>
                {value}
              </div>
            </div>
          ))}
        </div>

        {/* ── Footer ── */}
        <div
          style={{
            position: "absolute",
            bottom: 95,
            display: "flex",
            fontSize: 18,
            letterSpacing: 2,
            color: "rgba(255,255,255,0.18)",
          }}
        >
          ILLIQUA.ART
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 70,
            display: "flex",
            fontSize: 15,
            color: "rgba(255,255,255,0.12)",
          }}
        >
          NFT TOKEN ID VERIFIED ON XRP LEDGER
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      fonts: [
        { name: MONO,  data: monoRegular, weight: 400, style: "normal" },
        { name: MONO,  data: monoMedium,  weight: 500, style: "normal" },
        { name: SERIF, data: serifItalic, weight: 400, style: "italic" },
      ],
    }
  );

  const arrayBuffer = await imageResponse.arrayBuffer();
  return Buffer.from(arrayBuffer);
}