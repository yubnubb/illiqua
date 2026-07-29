export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { walletAddress, email } = body as {
      walletAddress: string;
      email: string;
    };

    if (!walletAddress) {
      return NextResponse.json(
        { error: "walletAddress is required" },
        { status: 400 }
      );
    }

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "A valid email is required" },
        { status: 400 }
      );
    }

    const db = getSupabaseAdmin();

    const { data: existing } = await db
      .from("holders")
      .select("id")
      .eq("wallet_address", walletAddress)
      .maybeSingle();

    if (existing) {
      const { error } = await db
        .from("holders")
        .update({ email })
        .eq("wallet_address", walletAddress);

      if (error) throw error;
    } else {
      const { error } = await db.from("holders").insert({
        wallet_address: walletAddress,
        email,
        cells_owned: 0,
      });

      if (error) throw error;
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("Update email error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update email" },
      { status: 500 }
    );
  }
}
