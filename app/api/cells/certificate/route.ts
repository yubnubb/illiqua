export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";

export async function GET(request: NextRequest) {
  try {
    const cellNumber = parseInt(
      request.nextUrl.searchParams.get("cellNumber") ?? "0"
    );
    if (!cellNumber) {
      return NextResponse.json({ found: false });
    }
    const db = getSupabaseAdmin();
    const { data } = await db
      .from("certificate_assets")
      .select("certificate_arweave_url")
      .eq("cell_number", cellNumber)
      .single();
    return NextResponse.json({
      found: !!data,
      certificateUrl: data?.certificate_arweave_url ?? null,
    });
  } catch {
    return NextResponse.json({ found: false });
  }
}
