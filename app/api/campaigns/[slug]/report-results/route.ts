export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";

type ReportedCell = {
  cellNumber: number;
  nftId: string;
  mintTxHash?: string;
  sellOfferId: string;
  offerTxHash?: string;
};

export async function POST(request: NextRequest) {
  // Same credential the charity app already holds to read the manifest —
  // one authorized party, one token, covering both endpoints it calls.
  const token = request.headers.get("x-manifest-token");
  if (!token || token !== process.env.MANIFEST_ACCESS_TOKEN) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { results } = body as { results?: ReportedCell[] };

    if (!Array.isArray(results) || results.length === 0) {
      return NextResponse.json(
        { error: "results must be a non-empty array" },
        { status: 400 }
      );
    }

    const db = getSupabaseAdmin();

    const { data: artwork, error: artworkError } = await db
      .from("artwork")
      .select("grid_cols")
      .eq("slug", "ominous-ripples")
      .single();

    if (artworkError || !artwork) {
      return NextResponse.json({ error: "Artwork record not found" }, { status: 404 });
    }

    const gridCols = artwork.grid_cols ?? 100;

    const outcomes: Array<{ cellNumber: number; status: string; error?: string }> = [];

    for (const item of results) {
      const { cellNumber, nftId, mintTxHash, sellOfferId, offerTxHash } = item;

      try {
        if (!cellNumber || !nftId || !sellOfferId) {
          outcomes.push({
            cellNumber: cellNumber ?? -1,
            status: "invalid",
            error: "cellNumber, nftId, and sellOfferId are all required",
          });
          continue;
        }

        // Idempotent — a cell might already be 'listed' from an earlier
        // report, or further along (reserved/sold) if a buyer has already
        // claimed it. Never overwrite either case.
        const { data: existing } = await db
          .from("cells")
          .select("cell_number")
          .eq("cell_number", cellNumber)
          .maybeSingle();

        if (existing) {
          outcomes.push({ cellNumber, status: "already_recorded" });
          continue;
        }

        const { data: certAsset } = await db
          .from("certificate_assets")
          .select("certificate_arweave_url, metadata_arweave_url")
          .eq("cell_number", cellNumber)
          .maybeSingle();

        if (!certAsset) {
          outcomes.push({
            cellNumber,
            status: "failed",
            error: "No pre-generated certificate found for this cell",
          });
          continue;
        }

        const gridX = (cellNumber - 1) % gridCols;
        const gridY = Math.floor((cellNumber - 1) / gridCols);

        const { error: insertError } = await db.from("cells").insert({
          cell_number: cellNumber,
          grid_x: gridX,
          grid_y: gridY,
          nft_id: nftId,
          arweave_url: certAsset.metadata_arweave_url,
          certificate_arweave_url: certAsset.certificate_arweave_url,
          charity_sell_offer_id: sellOfferId,
          status: "listed",
          listed_at: new Date().toISOString(),
        });

        if (insertError) {
          outcomes.push({ cellNumber, status: "failed", error: insertError.message });
          continue;
        }

        // Audit trail — best-effort. If this write fails, the cell is
        // still correctly recorded as listed above; this just means the
        // raw tx hashes won't be logged for this one cell.
        await db.from("mint_logs").insert({
          stage: "charity_mint_reported",
          cell_number: cellNumber,
          mint_tx_hash: mintTxHash ?? null,
          nft_token_id: nftId,
          offer_tx_hash: offerTxHash ?? null,
          offer_id: sellOfferId,
        });

        outcomes.push({ cellNumber, status: "recorded" });
      } catch (itemError) {
        outcomes.push({
          cellNumber: item.cellNumber ?? -1,
          status: "failed",
          error: itemError instanceof Error ? itemError.message : "Unknown error",
        });
      }
    }

    return NextResponse.json({
      outcomes,
      summary: {
        recorded: outcomes.filter((o) => o.status === "recorded").length,
        alreadyRecorded: outcomes.filter((o) => o.status === "already_recorded").length,
        failed: outcomes.filter((o) => o.status === "failed" || o.status === "invalid").length,
      },
    });
  } catch (error) {
    console.error("report-results error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to record results" },
      { status: 500 }
    );
  }
}