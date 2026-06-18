export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { mintCellNFT } from "@/lib/xrpl";
import { uploadMetadataToArweave, buildCellMetadata, arweaveUrl } from "@/lib/arweave";
import {
  getNextCellNumber,
  createCell,
  upsertHolder,
  getArtwork,
} from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    // ── Step 1: Parse request ─────────────────────────────────────────────
    const { walletAddress } = await request.json();

    if (!walletAddress) {
      return NextResponse.json(
        { error: "walletAddress is required" },
        { status: 400 }
      );
    }

    // ── Step 2: Get artwork record from Supabase ──────────────────────────
    const artwork = await getArtwork();
    if (!artwork) {
      return NextResponse.json(
        { error: "Artwork record not found" },
        { status: 404 }
      );
    }

    if (!artwork.arweave_master_url) {
      return NextResponse.json(
        { error: "Artwork not yet uploaded to Arweave" },
        { status: 400 }
      );
    }

    // ── Step 3: Get next cell number ──────────────────────────────────────
    const cellNumber = await getNextCellNumber();

    if (cellNumber > 1000000) {
      return NextResponse.json(
        { error: "All 1,000,000 cells have been claimed" },
        { status: 410 }
      );
    }

    // Calculate grid coordinates
    const gridX = cellNumber % 1000;
    const gridY = Math.floor(cellNumber / 1000);

    // ── Step 4: Build and upload NFT metadata to Arweave ─────────────────
    const metadata = buildCellMetadata(
      cellNumber,
      gridX,
      gridY,
      artwork.arweave_master_url
    );

    const metadataArweaveId = await uploadMetadataToArweave(metadata);
    const metadataUrl = arweaveUrl(metadataArweaveId);

    // ── Step 5: Mint NFT on XRPL ─────────────────────────────────────────
    const mintResult = await mintCellNFT(metadataUrl, walletAddress);

    if (!mintResult.success) {
      return NextResponse.json(
        { error: "NFT mint failed" },
        { status: 500 }
      );
    }

    // ── Step 6: Create cell record in Supabase ────────────────────────────
    const cellCreated = await createCell(
      cellNumber,
      walletAddress,
      mintResult.nftTokenId,
      metadataUrl
    );

    if (!cellCreated) {
      // NFT minted but DB write failed — log for manual recovery
      console.error("CRITICAL: NFT minted but cell record failed", {
        cellNumber,
        walletAddress,
        nftTokenId: mintResult.nftTokenId,
      });
    }

    // ── Step 7: Update holder record ──────────────────────────────────────
    await upsertHolder(walletAddress);

    // ── Step 8: Return success ────────────────────────────────────────────
    return NextResponse.json({
      success: true,
      cell: {
        cellNumber,
        gridX,
        gridY,
      },
      nft: {
        tokenId: mintResult.nftTokenId,
        mintTxHash: mintResult.mintTxHash,
        offerTxHash: mintResult.offerTxHash,
        offerId: mintResult.offerId,
      },
      metadata: {
        arweaveId: metadataArweaveId,
        arweaveUrl: metadataUrl,
      },
      message: `Cell #${cellNumber.toString().padStart(7, "0")} minted successfully`,
    });

  } catch (error) {
    console.error("Mint error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Mint failed" },
      { status: 500 }
    );
  }
}