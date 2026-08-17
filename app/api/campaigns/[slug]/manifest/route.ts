export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";

// Same taxon/transfer-fee values used in lib/protocol/xrpl.ts's
// mintCellNFT. Duplicated here since those constants aren't currently
// exported from that file — worth extracting to a shared constants
// module if this ever drifts out of sync.
const ILLIQUA_TAXON = 1337;
const TRANSFER_FEE = 3000;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  // Deliberately its own token, separate from ADMIN_SECRET — this route
  // only ever exposes public data (Arweave URLs, once populated), but
  // it's still gated to keep the full cell set from being scraped ahead
  // of launch.
  const token = request.headers.get("x-manifest-token");
  if (!token || token !== process.env.MANIFEST_ACCESS_TOKEN) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await params;

  try {
    const db = getSupabaseAdmin();

    const { data: artwork, error: artworkError } = await db
      .from("artwork")
      .select("charity_wallet_address, total_tokens")
      .eq("slug", slug)
      .single();

    if (artworkError || !artwork) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    if (!artwork.charity_wallet_address) {
      return NextResponse.json(
        { error: "This campaign has no authorized charity wallet yet" },
        { status: 400 }
      );
    }

    const { data: cells, error: cellsError } = await db
      .from("certificate_assets")
      .select("cell_number, metadata_arweave_url")
      .order("cell_number", { ascending: true });

    if (cellsError) {
      return NextResponse.json(
        { error: "Failed to load cell manifest" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      issuer: process.env.XRPL_ISSUER_ADDRESS,
      brokerDestination: process.env.XRPL_ISSUER_ADDRESS,
      taxon: ILLIQUA_TAXON,
      transferFee: TRANSFER_FEE,
      totalTokens: artwork.total_tokens,
      cells: (cells ?? []).map((c) => ({
        cellNumber: c.cell_number,
        metadataUrl: c.metadata_arweave_url,
      })),
    });
  } catch (error) {
    console.error("manifest error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to build manifest" },
      { status: 500 }
    );
  }
}