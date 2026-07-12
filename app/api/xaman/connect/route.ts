export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { createSignInPayload } from "@/lib/illiqua/xaman";

export async function GET() {
  try {
    const payload = await createSignInPayload();

    return NextResponse.json({
      success: true,
      uuid: payload.uuid,
      qrPng: payload.qrPng,
      deepLink: payload.deepLink,
      websocketUrl: payload.websocketUrl,
    });

  } catch (error) {
    console.error("Xaman connect error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create sign in payload" },
      { status: 500 }
    );
  }
}