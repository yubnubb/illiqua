export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { resendOfferForOrphanedNFT } from "@/lib/protocol/xrpl";
import { getOrphanedMints } from "@/lib/protocol/mint-log";

// GET — list all orphaned NFTs awaiting recovery
export async function GET() {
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

// POST — resend a sell offer for a specific orphaned NFT
export async function POST(request: NextRequest) {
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

    return NextResponse.json({
      success: true,
      nftTokenId,
      destinationWallet,
      offerTxHash: offerResult.txHash,
      offerId: offerResult.offerId,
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