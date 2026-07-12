export const dynamic = "force-dynamic";

import { generateTestnetWallet } from "@/lib/protocol/xrpl";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const wallet = await generateTestnetWallet();
    return NextResponse.json(wallet);
  } catch (error) {
    console.error("Wallet generation error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate wallet" },
      { status: 500 }
    );
  }
}