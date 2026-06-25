export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { buildCertificateImage } from "@/lib/certificate";
import { getArtwork } from "@/lib/supabase";
import { arweaveUrl } from "@/lib/arweave";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cellNumber = parseInt(searchParams.get("cell") ?? "1", 10);

    const artwork = await getArtwork();
    if (!artwork || !artwork.arweave_master_url) {
      return NextResponse.json(
        { error: "Artwork not found or not uploaded to Arweave yet" },
        { status: 404 }
      );
    }

    // Use actual grid dimensions from the artwork record
    const cols = artwork.grid_cols ?? 400;
    const gridX = (cellNumber - 1) % cols;
    const gridY = Math.floor((cellNumber - 1) / cols);

    const artworkRes = await fetch(arweaveUrl(artwork.arweave_master_url));
    if (!artworkRes.ok) {
      throw new Error(`Failed to fetch artwork: ${artworkRes.status}`);
    }
    const artworkArrayBuffer = await artworkRes.arrayBuffer();
    const artworkBuffer = Buffer.from(artworkArrayBuffer);
    const artworkMimeType =
      artworkRes.headers.get("content-type") ?? "image/svg+xml";
    const artworkDataUri = `data:${artworkMimeType};base64,${artworkBuffer.toString("base64")}`;

    const certificatePng = await buildCertificateImage(
      cellNumber,
      gridX,
      gridY,
      artworkDataUri,
      artwork.total_tokens,
      artwork.grid_cols,
      artwork.grid_rows,
      artwork.name,
      artwork.artist,
      artwork.edition_number,
      artwork.edition_size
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