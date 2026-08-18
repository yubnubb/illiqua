// Generates a unique, fully self-contained certificate image for each minted cell
// using Next.js's built-in ImageResponse (next/og), backed by Satori + resvg.
//
// v9 — Removed unused parameters (artworkName, artistName, editionNumber,
// editionSize, nftTokenId, artworkDataUri). None were referenced in the
// render — the certificate's content is fixed and anonymized by design.
// nftTokenId specifically can never be filled in here regardless: this
// function runs before minting, since its output feeds the mint's URI
// field, so the token ID doesn't exist yet at this point in the pipeline.

import "server-only";
import { ImageResponse } from "next/og";

const WIDTH  = 1080;
const HEIGHT = 1600;
const PAD    = 40;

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
  totalSupply: number,
  gridCols: number,
  gridRows: number
): Promise<Buffer> {
  const paddedNumber = cellNumber.toString().padStart(4, "0");
  const ownershipPct = (100 / totalSupply).toFixed(3);
  const issuedDate   = new Date().toISOString().split("T")[0];
  const artistLine   = "PART OF A CHARITABLE ART CAMPAIGN";

  const [monoRegular, monoMedium, serifItalic] = await Promise.all([
    loadGoogleFont(MONO, 400),
    loadGoogleFont(MONO, 500),
    loadGoogleFont(SERIF, 400, true),
  ]);

  const GoldDivider = () => (
    <div style={{ display: "flex", alignItems: "center", gap: 30, width: 760 }}>
      <div style={{ display: "flex", flex: 1, height: 1, backgroundColor: "rgba(255,215,0,0.22)" }} />
      <div style={{
        display: "flex", width: 14, height: 14,
        backgroundColor: "rgba(255,215,0,0.60)",
        transform: "rotate(45deg)", flexShrink: 0,
      }} />
      <div style={{ display: "flex", flex: 1, height: 1, backgroundColor: "rgba(255,215,0,0.22)" }} />
    </div>
  );

  const imageResponse = new ImageResponse(
    (
      <div
        style={{
          width: WIDTH,
          height: HEIGHT,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0a0a08",
          fontFamily: MONO,
        }}
      >
        <div
          style={{
            width: WIDTH - PAD * 2,
            height: HEIGHT - PAD * 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            border: "1px solid rgba(255,215,0,1.0)",
            backgroundColor: "#0a0a08",
          }}
        >
          {/* ── Header ── */}
          <div style={{ display: "flex", marginTop: 90, fontSize: 30, letterSpacing: 14, color: "rgba(255,215,0,0.85)" }}>
            ILLIQUA
          </div>
          <div style={{ display: "flex", marginTop: 12, fontSize: 24, letterSpacing: 8, color: "rgba(255,255,255,0.28)" }}>
            PATINA PROTOCOL · XRP LEDGER
          </div>

          <div style={{ display: "flex", width: 180, height: 1, backgroundColor: "rgba(255,255,255,0.10)", marginTop: 40 }} />

          {/* ── Title ── */}
          <div style={{
            display: "flex", marginTop: 28, fontSize: 112,
            fontStyle: "italic", fontFamily: SERIF,
            color: "#f5f0e8", lineHeight: 1.05,
            whiteSpace: "nowrap",
          }}>
            I Donated.
          </div>

          <div style={{
            display: "flex", marginTop: 30, fontSize: 21,
            letterSpacing: 2, color: "rgba(255,255,255,0.36)",
            whiteSpace: "nowrap",
          }}>
            {artistLine}
          </div>

          {/* ── Gold divider ── */}
          <div style={{ display: "flex", marginTop: 72 }}>
            <GoldDivider />
          </div>

          {/* ── Certificate label ── */}
          <div style={{ display: "flex", marginTop: 72, fontSize: 24, letterSpacing: 8, color: "rgba(255,215,0,0.70)" }}>
            CERTIFICATE OF PARTICIPATION
          </div>

          <div style={{
            display: "flex", marginTop: 26, fontSize: 66,
            fontWeight: 500, letterSpacing: 6, color: "#c8c4b8",
          }}>
            CELL #{paddedNumber}
          </div>

          <div style={{ display: "flex", marginTop: 18, fontSize: 24, letterSpacing: 6, color: "rgba(255,215,0,0.58)" }}>
            GRID POSITION {gridX}, {gridY} OF {gridCols} × {gridRows}
          </div>

          {/* ── Wide rule ── */}
          <div style={{ display: "flex", width: 760, height: 1, backgroundColor: "rgba(255,255,255,0.08)", marginTop: 72 }} />

          {/* ── Stats ── */}
          <div style={{ display: "flex", flexDirection: "column", width: 760, marginTop: 50, gap: 36 }}>
            {[
              { label: "SHARE OF RAISE", value: `${ownershipPct}%` },
              { label: "TOTAL SUPPLY", value: totalSupply.toLocaleString() },
              { label: "ISSUED",       value: issuedDate },
              { label: "LEDGER",       value: "XRP LEDGER" },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between" }}>
                <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "rgba(255,255,255,0.27)" }}>
                  {label}
                </div>
                <div style={{ display: "flex", fontSize: 27, color: "rgba(255,255,255,0.65)" }}>
                  {value}
                </div>
              </div>
            ))}
          </div>

          {/* ── Gold divider ── */}
          <div style={{ display: "flex", marginTop: 64 }}>
            <GoldDivider />
          </div>

          {/* ── Footer ── */}
          <div style={{ display: "flex", marginTop: 44, fontSize: 21, letterSpacing: 6, color: "rgba(255,255,255,0.18)" }}>
            ILLIQUA.ART
          </div>

          {/* ── Disclaimer ── */}
          <div style={{
            display: "flex", marginTop: 24, fontSize: 15,
            letterSpacing: 1, color: "rgba(255,255,255,0.55)",
            width: 740, textAlign: "center", flexWrap: "wrap",
            justifyContent: "center", lineHeight: 1.9,
          }}>
            This certificate is a permanent, on-chain record of a charitable contribution made through the Patina Protocol. It does not confer ownership, equity, or any legal interest in the underlying artwork, and does not constitute an investment, security, or financial instrument of any kind. Illiqua makes no representation regarding future value, resale, or transferability.
          </div>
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