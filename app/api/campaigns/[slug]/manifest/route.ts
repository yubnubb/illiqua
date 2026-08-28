export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";

const ILLIQUA_TAXON = 1337;
// Illiqua's fee is already collected explicitly and correctly through the
// broker-accept step's NFTokenBrokerFee. This is set to 0 deliberately —
// a nonzero value here would fire XRPL's native resale royalty on every
// single sale (issuer != owner is always true under this architecture,
// not just on genuine resales), silently taking an extra cut from the
// charity on top of the intended broker fee. Confirmed on cell 235:
// TransferFee: 3000 (3%) took an unintended extra 3% from every sale.
const TRANSFER_FEE = 0;

// Wide open on purpose — this endpoint is gated by MANIFEST_ACCESS_TOKEN,
// which is the real security boundary. CORS is only about which browser
// contexts are allowed to read the response, and a wildcard here avoids
// needing to track the charity-signer app's exact origin, which differs
// between dev (http://localhost:1420) and a built app (tauri://localhost).
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const token = request.headers.get("x-manifest-token");
  if (!token || token !== process.env.MANIFEST_ACCESS_TOKEN) {
    return corsJson({ error: "Unauthorized" }, { status: 401 });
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
      return corsJson({ error: "Campaign not found" }, { status: 404 });
    }

    if (!artwork.charity_wallet_address) {
      return corsJson(
        { error: "This campaign has no authorized charity wallet yet" },
        { status: 400 }
      );
    }

    const { data: cells, error: cellsError } = await db
      .from("certificate_assets")
      .select("cell_number, metadata_arweave_url")
      .order("cell_number", { ascending: true });

    if (cellsError) {
      return corsJson({ error: "Failed to load cell manifest" }, { status: 500 });
    }

    return corsJson({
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
    return corsJson(
      { error: error instanceof Error ? error.message : "Failed to build manifest" },
      { status: 500 }
    );
  }
}