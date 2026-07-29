export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getOrphanedPayments } from "@/lib/illiqua/supabase-admin";

export async function GET(request: NextRequest) {
  try {
    const secret = request.nextUrl.searchParams.get("secret");
    if (!process.env.ADMIN_SECRET || secret !== process.env.ADMIN_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orphanedPayments = await getOrphanedPayments();

    return NextResponse.json({
      success: true,
      count: orphanedPayments.length,
      orphanedPayments,
    });

  } catch (error) {
    console.error("Orphaned payments error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch orphaned payments" },
      { status: 500 }
    );
  }
}
