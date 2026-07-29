export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { resendOfferForOrphanedNFT } from "@/lib/protocol/xrpl";
import { getOrphanedMints } from "@/lib/protocol/mint-log";
import { createAcceptOfferPayload } from "@/lib/illiqua/xaman";
import { createHmac, timingSafeEqual } from "crypto";

// Recomputes the expected admin_access HMAC and compares it to the cookie
// in constant time — a plain === would leak timing information about how
// many leading bytes matched.
function isValidAdminCookie(cookieValue: string | undefined): boolean {
  if (!cookieValue || !process.env.ADMIN_SECRET) return false;

  const expected = createHmac("sha256", process.env.ADMIN_SECRET)
    .update("admin")
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "hex");
  const cookieBuf = Buffer.from(cookieValue, "hex");

  if (expectedBuf.length !== cookieBuf.length) return false;
  return timingSafeEqual(expectedBuf, cookieBuf);
}

// GET — list all orphaned NFTs awaiting recovery
export async function GET(request: NextRequest) {
  try {
    if (!isValidAdminCookie(request.cookies.get("admin_access")?.value)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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
  try {
    if (!isValidAdminCookie(request.cookies.get("admin_access")?.value)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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