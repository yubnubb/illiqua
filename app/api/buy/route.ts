export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createPaymentPayload } from "@/lib/illiqua/xaman";

export async function POST(request: NextRequest) {
  try {
    const issuerAddress = process.env.XRPL_ISSUER_ADDRESS;

    if (!issuerAddress) {
      return NextResponse.json(
        { error: "XRPL_ISSUER_ADDRESS is not configured" },
        { status: 500 }
      );
    }

    const { walletAddress, mode, cellNumber, paymentAmount = 2 } = await request.json();

    if (!walletAddress) {
      return NextResponse.json(
        { error: "walletAddress is required" },
        { status: 400 }
      );
    }

    // Floor at the 2 XRP minimum regardless of what the client sends.
    const amountXrp = Math.max(2, Number(paymentAmount) || 2);

    const memo =
      mode === "pick" && cellNumber
        ? `Illiqua: Cell #${cellNumber}`
        : `Illiqua: ${mode === "random" ? "Random" : "Next available"} cell`;

    const payload = await createPaymentPayload(
      issuerAddress,
      amountXrp,
      memo
    );

    return NextResponse.json({
      success: true,
      uuid: payload.uuid,
      qrPng: payload.qrPng,
      deepLink: payload.deepLink,
      websocketUrl: payload.websocketUrl,
    });

  } catch (error) {
    console.error("Buy payload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create payment request" },
      { status: 500 }
    );
  }
}