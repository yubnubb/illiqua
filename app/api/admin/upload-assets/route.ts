export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { uploadToArweave, arweaveUrl } from "@/lib/protocol/arweave";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const imageUrl = searchParams.get("url");

    const db = getSupabaseAdmin();

    let artworkBuffer: Buffer;
    let artworkMimeType: string;

    if (imageUrl) {
      // ── Fetch artwork from provided URL ─────────────────────────────────
      console.log("Fetching artwork from URL:", imageUrl);
      const res = await fetch(imageUrl);
      if (!res.ok) {
        return NextResponse.json(
          { error: `Failed to fetch image from URL: ${res.status}` },
          { status: 400 }
        );
      }
      const arrayBuffer = await res.arrayBuffer();
      artworkBuffer = Buffer.from(arrayBuffer);
      artworkMimeType = res.headers.get("content-type") ?? "image/jpeg";
    } else {
      return NextResponse.json(
        { error: "?url= parameter is required" },
        { status: 400 }
      );
    }

    // ── Upload artwork to Arweave ──────────────────────────────────────────
    console.log("Uploading artwork to Arweave...");
    const artworkArweaveId = await uploadToArweave(
      artworkBuffer,
      artworkMimeType,
      {
        "Asset-Type": "Artwork",
        "Artwork-Name": "Ominous Ripples",
        "Artist": "Shepard Fairey",
      }
    );
    const artworkArweaveUrl = arweaveUrl(artworkArweaveId);
    console.log("Artwork uploaded:", artworkArweaveUrl);

    // ── Update Supabase artwork record ─────────────────────────────────────
    const { error: updateError } = await db
      .from("artwork")
      .update({ arweave_master_url: artworkArweaveId })
      .eq("slug", "ominous-ripples");

    if (updateError) {
      return NextResponse.json(
        { error: `Supabase update failed: ${updateError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      artwork: {
        arweaveId: artworkArweaveId,
        arweaveUrl: artworkArweaveUrl,
      },
      message: "Artwork uploaded to Arweave and Supabase updated",
    });

  } catch (error) {
    console.error("Upload assets error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      { status: 500 }
    );
  }
}