// Generates a unique, fully self-contained certificate image for each minted cell
// using Next.js's built-in ImageResponse (next/og), backed by Satori + resvg.
//
// v3 — Pure typographic certificate. No artwork image (copyright clearance pending).
// Brand fonts (Cormorant Garamond + DM Mono) fetched from Google Fonts at request time.

import { ImageResponse } from "next/og";

const WIDTH  = 1080;
const HEIGHT = 1540;

const MONO  = "DM Mono";
const SERIF = "Cormorant Garamond";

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

export async function buildCertificateImage(
  cellNumber: number,
  gridX: number,
  gridY: number,
  _artworkDataUri?: string,   // retained for call-site compatibility, unused
  totalSupply: number = 100000,
  gridSize: number = 400,
  gridRows: number = 250,
  artworkName: string = "Ominous Ripples",
  artistName: string = "Shepard Fairey",
  editionNumber: number = 373,
  editionSize: number = 500
): Promise<Buffer> {
  const paddedNumber   = cellNumber.toString().padStart(6, "0");
  const ownershipPct   = (100 / totalSupply).toFixed(3);
  const issuedDate     = new Date().toISOString().split("T")[0];
  const artistLine     = `${artistName.toUpperCase()} · EDITION ${editionNumber} OF ${editionSize} · SIGNED ORIGINAL`;

  const [monoRegular, monoMedium, serifItalic] = await Promise.all([
    loadGoogleFont(MONO, 400),
    loadGoogleFont(MONO, 500),
    loadGoogleFont(SERIF, 400, true),
  ]);

  // Divider: thin gold lines with a rotated diamond in the centre
  const GoldDivider = () => (
    <div style={{ display: "flex", alignItems: "center", gap: 20, width: 700 }}>
      <div style={{ display: "flex", flex: 1, height: 1, backgroundColor: "rgba(255,215,0,0.20)" }} />
      <div style={{
        display: "flex",
        width: 8,
        height: 8,
        backgroundColor: "rgba(255,215,0,0.55)",
        transform: "rotate(45deg)",
        flexShrink: 0,
      }} />
      <div style={{ display: "flex", flex: 1, height: 1, backgroundColor: "rgba(255,215,0,0.20)" }} />
    </div>
  );

  const imageResponse = new ImageResponse(
    (
      <div
        style={{
          width: WIDTH,
          height: HEIGHT,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          backgroundColor: "#0a0a08",
          fontFamily: MONO,
          border: "6px solid rgba(255,215,0,0.75)",
        }}
      >
        {/* ── Header ── */}
        <div style={{ display: "flex", marginTop: 110, fontSize: 28, letterSpacing: 14, color: "rgba(255,215,0,0.85)" }}>
          ILLIQUA
        </div>
        <div style={{ display: "flex", marginTop: 12, fontSize: 22, letterSpacing: 8, color: "rgba(255,255,255,0.28)" }}>
          PATINA PROTOCOL · XRP LEDGER
        </div>

        {/* Short rule */}
        <div style={{ display: "flex", width: 160, height: 1, backgroundColor: "rgba(255,255,255,0.10)", marginTop: 40 }} />

        {/* ── Artwork title ── */}
        <div
          style={{
            display: "flex",
            marginTop: 40,
            fontSize: 92,
            fontStyle: "italic",
            fontFamily: SERIF,
            color: "#f5f0e8",
            lineHeight: 1.05,
          }}
        >
          {artworkName}
        </div>

        {/* Artist / edition line — kept on one line via explicit small size + no wrap */}
        <div
          style={{
            display: "flex",
            marginTop: 16,
            fontSize: 20,
            letterSpacing: 4,
            color: "rgba(255,255,255,0.36)",
            whiteSpace: "nowrap",
          }}
        >
          {artistLine}
        </div>

        {/* ── Gold divider ── */}
        <div style={{ display: "flex", marginTop: 70 }}>
          <GoldDivider />
        </div>

        {/* ── Certificate label ── */}
        <div style={{ display: "flex", marginTop: 70, fontSize: 22, letterSpacing: 6, color: "rgba(255,255,255,0.40)" }}>
          CERTIFICATE OF FRACTIONAL OWNERSHIP
        </div>

        {/* Cell number */}
        <div
          style={{
            display: "flex",
            marginTop: 28,
            fontSize: 52,
            fontWeight: 400,
            letterSpacing: 4,
            color: "#c8c4b8",
          }}
        >
          CELL #{paddedNumber}
        </div>

        {/* Grid position */}
        <div style={{ display: "flex", marginTop: 16, fontSize: 22, letterSpacing: 4, color: "rgba(255,215,0,0.60)" }}>
          GRID POSITION {gridX}, {gridY} OF {gridSize} × {gridRows}
        </div>

        {/* Wide rule */}
        <div style={{ display: "flex", width: 700, height: 1, backgroundColor: "rgba(255,255,255,0.08)", marginTop: 70 }} />

        {/* ── Stats table ── */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 700,
            marginTop: 50,
            gap: 38,
          }}
        >
          {[
            { label: "OWNERSHIP",    value: `${ownershipPct}%` },
            { label: "TOTAL SUPPLY", value: totalSupply.toLocaleString() },
            { label: "ISSUED",       value: issuedDate },
          ].map(({ label, value }) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between" }}>
              <div style={{ display: "flex", fontSize: 22, letterSpacing: 3, color: "rgba(255,255,255,0.27)" }}>
                {label}
              </div>
              <div style={{ display: "flex", fontSize: 24, color: "rgba(255,255,255,0.65)" }}>
                {value}
              </div>
            </div>
          ))}
        </div>

        {/* ── Gold divider ── */}
        <div style={{ display: "flex", marginTop: 70 }}>
          <GoldDivider />
        </div>

        {/* ── Footer ── */}
        <div style={{ display: "flex", marginTop: 40, fontSize: 20, letterSpacing: 4, color: "rgba(255,255,255,0.18)" }}>
          ILLIQUA.ART
        </div>
        <div style={{ display: "flex", marginTop: 10, fontSize: 17, letterSpacing: 2, color: "rgba(255,255,255,0.12)" }}>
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