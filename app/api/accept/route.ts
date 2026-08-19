export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createBuyOfferPayload } from "@/lib/illiqua/xaman";

export async function POST(request: NextRequest) {
  try {
    const { tokenId, ownerAddress, amountXrp } = await request.json();

    if (!tokenId || !ownerAddress || !amountXrp) {
      return NextResponse.json(
        { error: "tokenId, ownerAddress, and amountXrp are all required" },
        { status: 400 }
      );
    }

    const payload = await createBuyOfferPayload(tokenId, ownerAddress, amountXrp);

    return NextResponse.json({
      success: true,
      uuid: payload.uuid,
      qrPng: payload.qrPng,
      deepLink: payload.deepLink,
      websocketUrl: payload.websocketUrl,
    });

  } catch (error) {
    console.error("Buy offer payload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create buy offer request" },
      { status: 500 }
    );
  }
}