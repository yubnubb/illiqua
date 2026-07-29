import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getSupabaseAdmin();
    const { count } = await db
      .from("cells")
      .select("*", { count: "exact", head: true });

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      cells: count ?? 0,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Keepalive failed" },
      { status: 500 }
    );
  }
}
