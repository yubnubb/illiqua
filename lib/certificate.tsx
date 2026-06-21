// Generates a unique, fully self-contained certificate image for each minted cell
// using Next.js's built-in ImageResponse (next/og), backed by Satori + resvg.
// Brand fonts (Cormorant Garamond + DM Mono, matching illiqua.art) are fetched
// from Google Fonts at request time and passed in explicitly, since next/og's
// default bundled font (Noto Sans) doesn't match the site's typography.

import { ImageResponse } from "next/og";

const WIDTH = 1080;
const HEIGHT = 1540;

const MONO = "DM Mono";
const SERIF = "Cormorant Garamond";

// Fetch a Google Font's actual TTF/WOFF bytes for a given weight/style.
// Google's CSS endpoint returns a stylesheet with the real font file URL,
// which we then fetch separately to get raw bytes for next/og's fonts option.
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
      // Google serves different formats based on User-Agent; this UA
      // reliably gets TTF, which Satori/next-og parses fastest.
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
  artworkDataUri: string,
  totalSupply: number = 1000000,
  gridSize: number = 1000
): Promise<Buffer> {
  const paddedNumber = cellNumber.toString().padStart(7, "0");
  const ownershipPercent = (100 / totalSupply).toFixed(4);
  const issuedDate = new Date().toISOString().split("T")[0];

  const [monoRegular, monoMedium, serifItalic] = await Promise.all([
    loadGoogleFont(MONO, 400),
    loadGoogleFont(MONO, 500),
    loadGoogleFont(SERIF, 400, true),
  ]);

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
          position: "relative",
          fontFamily: MONO,
        }}
      >
        {/* Outer + inner border frames */}
        <div
          style={{
            position: "absolute",
            top: 40,
            left: 40,
            width: 1000,
            height: 1460,
            border: "2px solid rgba(255,215,0,0.5)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 56,
            left: 56,
            width: 968,
            height: 1428,
            border: "1px solid rgba(255,215,0,0.2)",
            display: "flex",
          }}
        />

        {/* Header */}
        <div
          style={{
            display: "flex",
            marginTop: 100,
            fontSize: 30,
            letterSpacing: 8,
            color: "rgba(255,215,0,0.85)",
          }}
        >
          ILLIQUA
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 12,
            fontSize: 18,
            letterSpacing: 4,
            color: "rgba(255,255,255,0.35)",
          }}
        >
          PATINA PROTOCOL · XRP LEDGER
        </div>

        <div
          style={{
            display: "flex",
            width: 200,
            height: 1,
            backgroundColor: "rgba(255,255,255,0.15)",
            marginTop: 35,
          }}
        />

        {/* Title — Cormorant Garamond italic, matches illiqua.art headline */}
        <div
          style={{
            display: "flex",
            marginTop: 35,
            fontSize: 51,
            fontStyle: "italic",
            fontFamily: SERIF,
            color: "#f5f0e8",
          }}
        >
          Ominous Ripples
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 14,
            fontSize: 22,
            letterSpacing: 2,
            color: "rgba(255,255,255,0.4)",
          }}
        >
          SHEPARD FAIREY · EDITION 1 OF 500 · SIGNED ORIGINAL
        </div>

        {/* Artwork swatch */}
        <img
          src={artworkDataUri}
          width={500}
          height={500}
          style={{
            marginTop: 45,
            border: "2px solid rgba(255,215,0,0.4)",
            objectFit: "cover",
          }}
        />

        {/* Certificate label */}
        <div
          style={{
            display: "flex",
            marginTop: 50,
            fontSize: 20,
            letterSpacing: 3,
            color: "rgba(255,255,255,0.5)",
          }}
        >
          CERTIFICATE OF FRACTIONAL OWNERSHIP
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 25,
            fontSize: 45,
            fontWeight: 500,
            fontFamily: MONO,
            color: "rgba(255,255,255,0.92)",
          }}
        >
          CELL #{paddedNumber}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 8,
            fontSize: 19,
            letterSpacing: 2,
            color: "rgba(255,215,0,0.6)",
          }}
        >
          GRID POSITION {gridX}, {gridY} OF {gridSize} × {gridSize}
        </div>

        <div
          style={{
            display: "flex",
            width: 700,
            height: 1,
            backgroundColor: "rgba(255,255,255,0.1)",
            marginTop: 45,
          }}
        />

        {/* Stats rows */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 700,
            marginTop: 35,
            gap: 30,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div style={{ display: "flex", fontSize: 17, letterSpacing: 1.5, color: "rgba(255,255,255,0.3)" }}>
              OWNERSHIP
            </div>
            <div style={{ display: "flex", fontSize: 19, color: "rgba(255,255,255,0.65)" }}>
              {ownershipPercent}%
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div style={{ display: "flex", fontSize: 17, letterSpacing: 1.5, color: "rgba(255,255,255,0.3)" }}>
              TOTAL SUPPLY
            </div>
            <div style={{ display: "flex", fontSize: 19, color: "rgba(255,255,255,0.65)" }}>
              {totalSupply.toLocaleString()}
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div style={{ display: "flex", fontSize: 17, letterSpacing: 1.5, color: "rgba(255,255,255,0.3)" }}>
              ISSUED
            </div>
            <div style={{ display: "flex", fontSize: 19, color: "rgba(255,255,255,0.65)" }}>
              {issuedDate}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            position: "absolute",
            bottom: 95,
            display: "flex",
            fontSize: 15,
            letterSpacing: 1.5,
            color: "rgba(255,255,255,0.2)",
          }}
        >
          ILLIQUA.ART
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 70,
            display: "flex",
            fontSize: 13,
            color: "rgba(255,255,255,0.15)",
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
        { name: MONO, data: monoRegular, weight: 400, style: "normal" },
        { name: MONO, data: monoMedium, weight: 500, style: "normal" },
        { name: SERIF, data: serifItalic, weight: 400, style: "italic" },
      ],
    }
  );

  const arrayBuffer = await imageResponse.arrayBuffer();
  return Buffer.from(arrayBuffer);
}