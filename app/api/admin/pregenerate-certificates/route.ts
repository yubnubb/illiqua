export const dynamic = "force-dynamic";
export const maxDuration = 60;

import { NextRequest, NextResponse } from "next/server";
import { buildCertificateImage } from "@/lib/protocol/certificate";
import {
  uploadToArweave,
  uploadMetadataToArweave,
  buildCellMetadata,
  arweaveUrl,
} from "@/lib/protocol/arweave";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";

const isTestnet =
  process.env.NEXT_PUBLIC_XRPL_NETWORK?.includes("altnet") ||
  process.env.XRPL_NETWORK?.includes("altnet");

const displayName = (name: string) => (isTestnet ? "Test Certificate" : name);
const displayArtist = (artist: string) => (isTestnet ? "John / Jane Doe" : artist);

// Processed synchronously within one request — a large range risks the
// serverless function timing out partway through. Call this repeatedly
// over smaller ranges for the full 5,000-cell run rather than raising
// this limit.
const MAX_PER_CALL = 50;

export async function POST(request: NextRequest) {
  const adminSecret = request.headers.get("x-admin-secret");
  if (!adminSecret || adminSecret !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { startCell, endCell, batchLabel } = body as {
      startCell?: number;
      endCell?: number;
      batchLabel?: string;
    };

    if (!startCell || !endCell || startCell > endCell) {
      return NextResponse.json(
        { error: "startCell and endCell are required, with startCell <= endCell" },
        { status: 400 }
      );
    }

    if (endCell - startCell + 1 > MAX_PER_CALL) {
      return NextResponse.json(
        { error: `Range too large for one call — max ${MAX_PER_CALL} cells per request` },
        { status: 400 }
      );
    }

    const db = getSupabaseAdmin();

    const { data: artwork, error: artworkError } = await db
      .from("artwork")
      .select("*")
      .eq("slug", "ominous-ripples")
      .single();

    if (artworkError || !artwork) {
      return NextResponse.json({ error: "Artwork record not found" }, { status: 404 });
    }

    const gridCols = artwork.grid_cols ?? 100;
    const gridRows = artwork.grid_rows ?? 50;

    const results: Array<{
      cellNumber: number;
      status: string;
      error?: string;
      certificateUrl?: string;
      metadataUrl?: string;
    }> = [];

    for (let cellNumber = startCell; cellNumber <= endCell; cellNumber++) {
      try {
        // Idempotent — skip cells that already have a certificate, so this
        // route is safe to re-run over a range without redoing work or
        // creating duplicate Arweave uploads.
        const { data: existing } = await db
          .from("certificate_assets")
          .select("cell_number")
          .eq("cell_number", cellNumber)
          .maybeSingle();

        if (existing) {
          results.push({ cellNumber, status: "skipped_existing" });
          continue;
        }

        const gridX = (cellNumber - 1) % gridCols;
        const gridY = Math.floor((cellNumber - 1) / gridCols);

        const certificatePng = await buildCertificateImage(
          cellNumber,
          gridX,
          gridY,
          undefined, // no artwork image — anonymized design
          artwork.total_tokens,
          gridCols,
          gridRows,
          displayName(artwork.name),
          displayArtist(artwork.artist),
          artwork.edition_number,
          artwork.edition_size
        );

        const certificateArweaveId = await uploadToArweave(certificatePng, "image/png", {
          "Asset-Type": "Certificate",
          "Cell-Number": cellNumber.toString(),
        });
        const certificateUrl = arweaveUrl(certificateArweaveId);

        const metadata = buildCellMetadata(
          cellNumber,
          gridX,
          gridY,
          certificateArweaveId,
          displayName(artwork.name),
          displayArtist(artwork.artist),
          artwork.edition_number,
          artwork.edition_size,
          artwork.total_tokens,
          gridCols,
          gridRows
        );

        const metadataArweaveId = await uploadMetadataToArweave(metadata);
        const metadataUrl = arweaveUrl(metadataArweaveId);

        const { error: insertError } = await db.from("certificate_assets").insert({
          cell_number: cellNumber,
          grid_x: gridX,
          grid_y: gridY,
          certificate_arweave_id: certificateArweaveId,
          certificate_arweave_url: certificateUrl,
          metadata_arweave_url: metadataUrl,
          batch_label: batchLabel ?? null,
        });

        if (insertError) {
          results.push({ cellNumber, status: "db_insert_failed", error: insertError.message });
          continue;
        }

        results.push({
          cellNumber,
          status: "success",
          certificateUrl,
          metadataUrl,
        });
      } catch (cellError) {
        results.push({
          cellNumber,
          status: "failed",
          error: cellError instanceof Error ? cellError.message : "Unknown error",
        });
      }
    }

    return NextResponse.json({
      requested: { startCell, endCell },
      results,
      summary: {
        success: results.filter((r) => r.status === "success").length,
        skipped: results.filter((r) => r.status === "skipped_existing").length,
        failed: results.filter(
          (r) => r.status === "failed" || r.status === "db_insert_failed"
        ).length,
      },
    });
  } catch (error) {
    console.error("pregenerate-certificates error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Batch generation failed" },
      { status: 500 }
    );
  }
}