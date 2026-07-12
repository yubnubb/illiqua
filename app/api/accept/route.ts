export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createAcceptOfferPayload } from "@/lib/illiqua/xaman";

export async function POST(request: NextRequest) {
  try {
    const { offerId } = await request.json();

    if (!offerId) {
      return NextResponse.json(
        { error: "offerId is required" },
        { status: 400 }
      );
    }

    const payload = await createAcceptOfferPayload(offerId);

    return NextResponse.json({
      success: true,
      uuid: payload.uuid,
      qrPng: payload.qrPng,
      deepLink: payload.deepLink,
      websocketUrl: payload.websocketUrl,
    });

  } catch (error) {
    console.error("Accept offer payload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create accept request" },
      { status: 500 }
    );
  }
}