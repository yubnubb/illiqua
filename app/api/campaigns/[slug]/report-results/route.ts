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

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-manifest-token",
};

function corsJson(body: unknown, init?: ResponseInit) {
  return NextResponse.json(body, {
    ...init,
    headers: { ...CORS_HEADERS, ...(init?.headers ?? {}) },
  });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(request: NextRequest) {
  const token = request.headers.get("x-manifest-token");
  if (!token || token !== process.env.MANIFEST_ACCESS_TOKEN) {
    return corsJson({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { results } = body as { results?: ReportedCell[] };

    if (!Array.isArray(results) || results.length === 0) {
      return corsJson({ error: "results must be a non-empty array" }, { status: 400 });
    }

    const db = getSupabaseAdmin();

    const { data: artwork, error: artworkError } = await db
      .from("artwork")
      .select("grid_cols, charity_wallet_address")
      .eq("slug", "ominous-ripples")
      .single();

    if (artworkError || !artwork) {
      return corsJson({ error: "Artwork record not found" }, { status: 404 });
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

        // Not "best-effort, ignore failures" anymore — a silently
        // swallowed error here is exactly what caused this insert to
        // fail invisibly on every prior call.
        const { error: logError } = await db.from("mint_logs").insert({
          stage: "charity_mint_reported",
          destination_wallet: artwork.charity_wallet_address ?? "unknown",
          cell_number: cellNumber,
          mint_tx_hash: mintTxHash ?? null,
          nft_token_id: nftId,
          offer_tx_hash: offerTxHash ?? null,
          offer_id: sellOfferId,
        });

        if (logError) {
          console.error(`mint_logs insert failed for cell ${cellNumber}:`, logError.message);
        }

        outcomes.push({ cellNumber, status: "recorded" });
      } catch (itemError) {
        outcomes.push({
          cellNumber: item.cellNumber ?? -1,
          status: "failed",
          error: itemError instanceof Error ? itemError.message : "Unknown error",
        });
      }
    }

    return corsJson({
      outcomes,
      summary: {
        recorded: outcomes.filter((o) => o.status === "recorded").length,
        alreadyRecorded: outcomes.filter((o) => o.status === "already_recorded").length,
        failed: outcomes.filter((o) => o.status === "failed" || o.status === "invalid").length,
      },
    });
  } catch (error) {
    console.error("report-results error:", error);
    return corsJson(
      { error: error instanceof Error ? error.message : "Failed to record results" },
      { status: 500 }
    );
  }
}