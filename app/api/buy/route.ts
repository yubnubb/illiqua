export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getPayloadStatus } from "@/lib/xaman";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ uuid: string }> }
) {
  try {
    const { uuid } = await params;
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get("wallet");
    const mode = searchParams.get("mode") ?? "next";
    const cellNumber = searchParams.get("cellNumber");

    const status = await getPayloadStatus(uuid);
    console.log(`[buy/status] uuid=${uuid} resolved=${status.resolved} signed=${status.signed}`);

    // Payment not yet resolved
    if (!status.resolved) {
      return NextResponse.json({
        success: true,
        paid: false,
        minted: false,
      });
    }

    // Payment rejected
    if (!status.signed) {
      console.log(`[buy/status] uuid=${uuid} payment REJECTED`);
      return NextResponse.json({
        success: true,
        paid: false,
        minted: false,
        rejected: true,
      });
    }

    // Payment confirmed — now trigger the mint
    if (!walletAddress) {
      return NextResponse.json(
        { error: "wallet param required to complete mint" },
        { status: 400 }
      );
    }

    console.log(`[buy/status] uuid=${uuid} payment confirmed, calling /api/mint`, {
      walletAddress,
      mode,
      cellNumber,
    });

    const mintRes = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/mint`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress,
          mode,
          ...(cellNumber && { cellNumber: parseInt(cellNumber, 10) }),
        }),
      }
    );

    const mintData = await mintRes.json();
    console.log(`[buy/status] uuid=${uuid} mint response:`, mintData);

    if (!mintData.success) {
      return NextResponse.json({
        success: true,
        paid: true,
        minted: false,
        mintError: mintData.error,
      });
    }

    return NextResponse.json({
      success: true,
      paid: true,
      minted: true,
      cell: mintData.cell,
      nft: mintData.nft,
      message: mintData.message,
    });

  } catch (error) {
    console.error("Buy status error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Status check failed" },
      { status: 500 }
    );
  }
}