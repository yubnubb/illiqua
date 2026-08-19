export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, getArtwork } from "@/lib/illiqua/supabase-admin";

export async function GET(request: NextRequest) {
  try {
    const cellNumber = parseInt(request.nextUrl.searchParams.get("cellNumber") ?? "0");

    let totalTokens = 5000;
    try {
      const artwork = await getArtwork();
      totalTokens = artwork?.total_tokens ?? 5000;
    } catch {
      totalTokens = 5000;
    }

    if (!cellNumber || cellNumber < 1 || cellNumber > totalTokens) {
      return NextResponse.json({ available: false, reason: "invalid" });
    }

    const db = getSupabaseAdmin();
    const { data } = await db
      .from("cells")
      .select("status")
      .eq("cell_number", cellNumber)
      .maybeSingle();

    // Under the broker model, a cell is only genuinely available if the
    // charity has already minted and listed it. No row at all means the
    // charity hasn't gotten to it yet — not available, same as taken from
    // a buyer's perspective. Only status = 'listed' means it's for sale.
    const available = data?.status === "listed";

    return NextResponse.json({
      available,
      reason: !data ? "not_yet_minted" : available ? "available" : "taken",
    });
  } catch (error) {
    console.error("Cell check error:", error);
    return NextResponse.json(
      { available: false, reason: "error" },
      { status: 500 }
    );
  }
}