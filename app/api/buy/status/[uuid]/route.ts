export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getPayloadStatus } from "@/lib/illiqua/xaman";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";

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

    const db = getSupabaseAdmin();

    // ── Idempotency check ───────────────────────────────────────────────
    // Has this payment uuid already triggered a mint (in progress or done)?
    // tx_hash stores the Xaman payload uuid here, used purely as an idempotency key.
    const { data: existing } = await db
      .from("transactions")
      .select("*")
      .eq("tx_hash", uuid)
      .maybeSingle();

    if (existing) {
      console.log(`[buy/status] uuid=${uuid} already processed, status=${existing.status}`);

      if (existing.status === "confirmed") {
        // Mint already completed — return the cached result instead of re-minting
        return NextResponse.json({
          success: true,
          paid: true,
          minted: true,
          cell: existing.cell_data,
          nft: existing.nft_data,
          message: "Already minted",
        });
      }

      if (existing.status === "pending") {
        // Mint is currently in flight from a previous poll — don't start another
        return NextResponse.json({
          success: true,
          paid: true,
          minted: false,
        });
      }

      // status === "failed" — fall through and let it retry below
    }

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

    // Claim this uuid immediately, before calling /api/mint, so any
    // concurrent poll request sees "pending" and backs off instead of
    // racing us to mint a second NFT for the same payment.
    if (!existing) {
      await db.from("transactions").insert({
        wallet_address: walletAddress,
        tx_hash: uuid,
        amount_xrp: 1,
        status: "pending",
      });
    } else {
      await db
        .from("transactions")
        .update({ status: "pending" })
        .eq("tx_hash", uuid);
    }

    console.log(`[buy/status] uuid=${uuid} claimed, calling /api/mint`, {
      walletAddress,
      mode,
      cellNumber,
    });

    const mintRes = await fetch(
      `${request.nextUrl.origin}/api/mint`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET ?? "" },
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
      await db
        .from("transactions")
        .update({ status: "failed" })
        .eq("tx_hash", uuid);

      return NextResponse.json({
        success: true,
        paid: true,
        minted: false,
        mintError: mintData.error,
      });
    }

    // Cache the result against this uuid so any further polls (or duplicate
    // requests) return the same answer instead of minting again.
    await db
      .from("transactions")
      .update({
        status: "confirmed",
        cell_data: mintData.cell,
        nft_data: mintData.nft,
      })
      .eq("tx_hash", uuid);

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