export const dynamic = "force-dynamic";
export const maxDuration = 30;

import { NextRequest, NextResponse } from "next/server";
import { getBuyOfferPayloadStatus } from "@/lib/illiqua/xaman";
import { getOfferIdFromTxHash } from "@/lib/protocol/xrpl";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ uuid: string }> }
) {
  try {
    const { uuid } = await params;
    const { searchParams } = new URL(request.url);
    const cellNumberParam = searchParams.get("cellNumber");

    const db = getSupabaseAdmin();

    // ── Idempotency check ───────────────────────────────────────────────
    // Same pattern as the original file — claim this uuid before calling
    // the downstream settlement step, so a second concurrent poll backs
    // off instead of racing to broker-accept the same cell twice.
    const { data: existing } = await db
      .from("transactions")
      .select("*")
      .eq("tx_hash", uuid)
      .maybeSingle();

    if (existing) {
      if (existing.status === "confirmed") {
        return NextResponse.json({
          success: true,
          signed: true,
          settled: true,
          cell: existing.cell_data,
          nft: existing.nft_data,
          message: "Already settled",
        });
      }
      if (existing.status === "pending") {
        return NextResponse.json({ success: true, signed: true, settled: false });
      }
      // status === "failed" — fall through and let it retry below
    }

    // There's a real, brief lag between the websocket push notification
    // (what triggered this call in the first place) and Xaman's own REST
    // API reflecting that same "signed" state. Retry a few times rather
    // than failing on the very first check — a momentary gap here isn't
    // a real failure, it's just Xaman's two APIs not being instantly
    // consistent with each other.
    let status = await getBuyOfferPayloadStatus(uuid);
    let attempts = 0;
    while (!status.resolved && attempts < 5) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      status = await getBuyOfferPayloadStatus(uuid);
      attempts++;
    }

    if (!status.resolved) {
      return NextResponse.json({ success: true, signed: false, settled: false });
    }

    if (!status.signed) {
      return NextResponse.json({ success: true, signed: false, settled: false, rejected: true });
    }

    if (!status.txHash) {
      return NextResponse.json(
        { error: "Buy offer was signed but no transaction hash was returned" },
        { status: 500 }
      );
    }

    if (!cellNumberParam) {
      return NextResponse.json(
        { error: "cellNumber param is required to complete settlement" },
        { status: 400 }
      );
    }

    const cellNumber = parseInt(cellNumberParam, 10);

    // Claim this uuid before calling broker-accept.
    if (!existing) {
      await db.from("transactions").insert({
        wallet_address: status.walletAddress ?? "unknown",
        tx_hash: uuid,
        amount_xrp: 0,
        status: "pending",
      });
    } else {
      await db.from("transactions").update({ status: "pending" }).eq("tx_hash", uuid);
    }

    // Buy offer was signed — look up its real on-ledger offer ID from the
    // transaction hash. Xaman only returns the hash, not the resulting
    // offer's ledger index.
    const buyOfferId = await getOfferIdFromTxHash(status.txHash);

    if (!buyOfferId) {
      await db.from("transactions").update({ status: "failed" }).eq("tx_hash", uuid);
      return NextResponse.json({
        success: true,
        signed: true,
        settled: false,
        settleError: "Could not extract the buy offer ID from the signed transaction",
      });
    }

    const brokerRes = await fetch(`${request.nextUrl.origin}/api/broker-accept`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET ?? "",
      },
      body: JSON.stringify({ cellNumber, buyOfferId }),
    });

    const brokerData = await brokerRes.json();

    if (!brokerData.success) {
      await db.from("transactions").update({ status: "failed" }).eq("tx_hash", uuid);
      return NextResponse.json({
        success: true,
        signed: true,
        settled: false,
        settleError: brokerData.error,
      });
    }

    const cellData = { cellNumber: brokerData.cellNumber };
    const nftData = {
      tokenId: brokerData.nftId,
      txHash: brokerData.txHash,
      brokerFeeXrp: brokerData.brokerFeeXrp,
      charityAmountXrp: brokerData.charityAmountXrp,
    };

    await db
      .from("transactions")
      .update({
        status: "confirmed",
        cell_data: cellData,
        nft_data: nftData,
      })
      .eq("tx_hash", uuid);

    return NextResponse.json({
      success: true,
      signed: true,
      settled: true,
      cell: cellData,
      nft: nftData,
      message: `Cell #${cellNumber} purchased successfully`,
    });
  } catch (error) {
    console.error("Buy status error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Status check failed" },
      { status: 500 }
    );
  }
}