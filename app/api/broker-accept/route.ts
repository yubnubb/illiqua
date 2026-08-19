export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getClient, getIssuerWallet } from "@/lib/protocol/xrpl";
import { getSupabaseAdmin, releaseCell } from "@/lib/illiqua/supabase-admin";

const BROKER_FEE_BPS = 1000; // 10%, in basis points

export async function POST(request: NextRequest) {
  try {
    const { cellNumber, buyOfferId } = (await request.json()) as {
      cellNumber?: number;
      buyOfferId?: string;
    };

    if (!cellNumber || !buyOfferId) {
      return NextResponse.json(
        { error: "cellNumber and buyOfferId are required" },
        { status: 400 }
      );
    }

    const db = getSupabaseAdmin();

    const { data: cell, error: cellError } = await db
      .from("cells")
      .select("status, charity_sell_offer_id, nft_id, owner_wallet, broker_accept_tx_hash")
      .eq("cell_number", cellNumber)
      .single();

    if (cellError || !cell) {
      return NextResponse.json({ error: `Cell #${cellNumber} not found` }, { status: 404 });
    }

    // Idempotent — if this cell already settled, return the existing
    // result instead of erroring or attempting a duplicate settlement.
    if (cell.status === "sold") {
      return NextResponse.json({
        success: true,
        alreadySettled: true,
        cellNumber,
        txHash: cell.broker_accept_tx_hash,
      });
    }

    if (!cell.charity_sell_offer_id) {
      return NextResponse.json(
        { error: `Cell #${cellNumber} has no charity sell offer on record` },
        { status: 400 }
      );
    }

    if (cell.status !== "reserved") {
      return NextResponse.json(
        { error: `Cell #${cellNumber} is not in 'reserved' status (currently: ${cell.status})` },
        { status: 409 }
      );
    }

    const client = await getClient();

    try {
      // Look up the buy offer's real, on-chain amount directly — don't
      // trust a value passed through the request. The offer's own ledger
      // index (its ID) is what's needed to fetch it; that's what
      // buyOfferId already is.
      const offerLookup = await client.request({
        command: "ledger_entry",
        index: buyOfferId,
        ledger_index: "validated",
      });

      const offerNode = offerLookup.result.node as unknown as Record<string, unknown>;
      const buyOfferAmountDrops = offerNode?.["Amount"] as string | undefined;

      if (!buyOfferAmountDrops) {
        return NextResponse.json(
          { error: `Could not look up buy offer ${buyOfferId} on the ledger` },
          { status: 400 }
        );
      }

      const buyAmountDropsNum = Number(buyOfferAmountDrops);
      const brokerFeeDrops = Math.round((buyAmountDropsNum * BROKER_FEE_BPS) / 10000);

      const issuer = getIssuerWallet();

      const acceptTx = {
        TransactionType: "NFTokenAcceptOffer" as const,
        Account: issuer.address,
        NFTokenSellOffer: cell.charity_sell_offer_id,
        NFTokenBuyOffer: buyOfferId,
        NFTokenBrokerFee: brokerFeeDrops.toString(),
        SourceTag: parseInt(process.env.XRPL_SOURCE_TAG ?? "0"),
      };

      const prepared = await client.autofill(acceptTx, 15);
      const signed = issuer.sign(prepared);
      const result = await client.submitAndWait(signed.tx_blob);

      const meta = result.result.meta as unknown as Record<string, unknown>;
      const txResult = meta?.["TransactionResult"] as string | undefined;

      if (txResult !== "tesSUCCESS") {
        // Don't leave the cell stranded in 'reserved' — same pattern as
        // every other failure path in this codebase.
        await releaseCell(cellNumber);
        return NextResponse.json(
          { error: `Broker-accept failed on-chain: ${txResult ?? "unknown"}` },
          { status: 500 }
        );
      }

      const charityAmountDrops = buyAmountDropsNum - brokerFeeDrops;

      const { error: updateError } = await db
        .from("cells")
        .update({
          status: "sold",
          sold_at: new Date().toISOString(),
          buyer_offer_id: buyOfferId,
          broker_accept_tx_hash: signed.hash,
          broker_fee_paid_xrp: brokerFeeDrops / 1_000_000,
          charity_amount_xrp: charityAmountDrops / 1_000_000,
        })
        .eq("cell_number", cellNumber);

      if (updateError) {
        console.error(
          `CRITICAL: broker-accept succeeded on-chain but cells update failed for cell ${cellNumber}:`,
          updateError.message
        );
      }

      await db.from("mint_logs").insert({
        stage: "broker_accept_succeeded",
        destination_wallet: cell.owner_wallet ?? "unknown",
        cell_number: cellNumber,
        offer_id: buyOfferId,
        mint_tx_hash: signed.hash,
        nft_token_id: cell.nft_id,
      });

      return NextResponse.json({
        success: true,
        cellNumber,
        txHash: signed.hash,
        brokerFeeXrp: brokerFeeDrops / 1_000_000,
        charityAmountXrp: charityAmountDrops / 1_000_000,
        nftId: cell.nft_id,
      });
    } finally {
      await client.disconnect();
    }
  } catch (error) {
    console.error("broker-accept error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Broker-accept failed" },
      { status: 500 }
    );
  }
}