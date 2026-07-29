export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getOrphanedPayments } from "@/lib/illiqua/supabase-admin";
import { createHmac, timingSafeEqual } from "crypto";

// Recomputes the expected admin_access HMAC and compares it to the cookie
// in constant time — a plain === would leak timing information about how
// many leading bytes matched.
function isValidAdminCookie(cookieValue: string | undefined): boolean {
  if (!cookieValue || !process.env.ADMIN_SECRET) return false;

  const expected = createHmac("sha256", process.env.ADMIN_SECRET)
    .update("admin")
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "hex");
  const cookieBuf = Buffer.from(cookieValue, "hex");

  if (expectedBuf.length !== cookieBuf.length) return false;
  return timingSafeEqual(expectedBuf, cookieBuf);
}

export async function GET(request: NextRequest) {
  try {
    if (!isValidAdminCookie(request.cookies.get("admin_access")?.value)) {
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
