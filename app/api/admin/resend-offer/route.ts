export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { resendOfferForOrphanedNFT } from "@/lib/protocol/xrpl";
import { getOrphanedMints } from "@/lib/protocol/mint-log";
import { createAcceptOfferPayload } from "@/lib/illiqua/xaman";

function checkAdminSecret(request: NextRequest): boolean {
  const secret = request.nextUrl.searchParams.get("secret");
  return !!process.env.ADMIN_SECRET && secret === process.env.ADMIN_SECRET;
}

// GET — list all orphaned NFTs awaiting recovery
export async function GET(request: NextRequest) {
  if (!checkAdminSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const orphans = await getOrphanedMints();
    return NextResponse.json({
      success: true,
      count: orphans.length,
      orphans,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch orphaned mints" },
      { status: 500 }
    );
  }
}

// POST — resend a sell offer for a specific orphaned NFT, then create the
// Xaman accept payload for it so the buyer has an immediate QR/deep link.
export async function POST(request: NextRequest) {
  if (!checkAdminSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { nftTokenId, destinationWallet } = await request.json();

    if (!nftTokenId || !destinationWallet) {
      return NextResponse.json(
        { error: "nftTokenId and destinationWallet are required" },
        { status: 400 }
      );
    }

    const offerResult = await resendOfferForOrphanedNFT(
      nftTokenId,
      destinationWallet
    );

    const payload = await createAcceptOfferPayload(offerResult.offerId);

    return NextResponse.json({
      success: true,
      nftTokenId,
      destinationWallet,
      offerTxHash: offerResult.txHash,
      offerId: offerResult.offerId,
      qrPng: payload.qrPng,
      deepLink: payload.deepLink,
      message: "Sell offer resent successfully. Buyer can now accept it in Xaman.",
    });

  } catch (error) {
    console.error("Resend offer error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to resend offer" },
      { status: 500 }
    );
  }
}