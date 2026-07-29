export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, getArtwork } from "@/lib/illiqua/supabase-admin";

export async function GET(request: NextRequest) {
  try {
    const cellNumber = parseInt(request.nextUrl.searchParams.get("cellNumber") ?? "0");

    let totalTokens = 100000;
    try {
      const artwork = await getArtwork();
      totalTokens = artwork?.total_tokens ?? 100000;
    } catch {
      totalTokens = 100000;
    }

    if (!cellNumber || cellNumber < 1 || cellNumber > totalTokens) {
      return NextResponse.json({ available: false, reason: "invalid" });
    }

    const db = getSupabaseAdmin();
    const { data } = await db
      .from("cells")
      .select("cell_number")
      .eq("cell_number", cellNumber)
      .maybeSingle();

    return NextResponse.json({
      available: !data,
      reason: data ? "taken" : "available",
    });
  } catch (error) {
    console.error("Cell check error:", error);
    return NextResponse.json(
      { available: false, reason: "error" },
      { status: 500 }
    );
  }
}