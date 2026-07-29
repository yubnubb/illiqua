export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { buildCertificateImage } from "@/lib/protocol/certificate";
import { getArtwork } from "@/lib/illiqua/supabase-admin";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cellNumber = parseInt(searchParams.get("cell") ?? "1", 10);
    const tokenId = searchParams.get("tokenId") ??
      "0000000000000000000000000000000000000000000000000000000000000000";

    const artwork = await getArtwork();
    if (!artwork) {
      return NextResponse.json(
        { error: "Artwork not found" },
        { status: 404 }
      );
    }

    const cols = artwork.grid_cols ?? 400;
    const gridX = (cellNumber - 1) % cols;
    const gridY = Math.floor((cellNumber - 1) / cols);

    const certificatePng = await buildCertificateImage(
      cellNumber,
      gridX,
      gridY,
      undefined,
      artwork.total_tokens,
      artwork.grid_cols,
      artwork.grid_rows,
      artwork.name,
      artwork.artist,
      artwork.edition_number,
      artwork.edition_size,
      tokenId
    );

    return new NextResponse(new Uint8Array(certificatePng), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store",
      },
    });

  } catch (error) {
    console.error("Certificate preview error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate preview" },
      { status: 500 }
    );
  }
}