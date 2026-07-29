export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, getArtwork } from "@/lib/illiqua/supabase-admin";
import { buildCertificateImage } from "@/lib/protocol/certificate";

const isTestnet = process.env.NEXT_PUBLIC_XRPL_NETWORK?.includes("altnet")
  || process.env.XRPL_NETWORK?.includes("altnet");

const displayName = (name: string) => isTestnet ? "Test Certificate" : name;
const displayArtist = (artist: string) => isTestnet ? "John / Jane Doe" : artist;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const mode = searchParams.get("mode") ?? "next";
    const requestedCell = parseInt(searchParams.get("cellNumber") ?? "0");

    const db = getSupabaseAdmin();
    const artwork = await getArtwork();
    if (!artwork) {
      return NextResponse.json({ error: "Artwork not found" }, { status: 404 });
    }

    let cellNumber: number;

    if (mode === "pick" && requestedCell >= 1) {
      cellNumber = requestedCell;
    } else if (mode === "next") {
      // Find the next available cell number
      const { data: takenCells } = await db
        .from("cells")
        .select("cell_number")
        .order("cell_number", { ascending: true });
      const takenSet = new Set(
        (takenCells ?? []).map((c: { cell_number: number }) => c.cell_number)
      );
      let next = 1;
      while (takenSet.has(next) && next <= artwork.total_tokens) next++;
      cellNumber = next;
    } else {
      // random mode — pick a random available cell
      const { data: takenCells } = await db
        .from("cells")
        .select("cell_number");
      const takenSet = new Set(
        (takenCells ?? []).map((c: { cell_number: number }) => c.cell_number)
      );
      let attempts = 0;
      let candidate = Math.floor(Math.random() * artwork.total_tokens) + 1;
      while (takenSet.has(candidate) && attempts < 100) {
        candidate = Math.floor(Math.random() * artwork.total_tokens) + 1;
        attempts++;
      }
      cellNumber = candidate;
    }

    const gridX = (cellNumber - 1) % artwork.grid_cols;
    const gridY = Math.floor((cellNumber - 1) / artwork.grid_cols);

    const pngBuffer = await buildCertificateImage(
      cellNumber,
      gridX,
      gridY,
      undefined,
      artwork.total_tokens,
      artwork.grid_cols,
      artwork.grid_rows,
      displayName(artwork.name),
      displayArtist(artwork.artist),
      artwork.edition_number,
      artwork.edition_size
    );

    const base64 = pngBuffer.toString("base64");
    const dataUri = `data:image/png;base64,${base64}`;

    return NextResponse.json({
      found: true,
      cellNumber,
      certificateDataUri: dataUri,
    });

  } catch (error) {
    console.error("Certificate preview error:", error);
    return NextResponse.json({ found: false }, { status: 500 });
  }
}
