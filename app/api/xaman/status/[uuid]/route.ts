export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getPayloadStatus } from "@/lib/illiqua/xaman";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ uuid: string }> }
) {
  try {
    const { uuid } = await params;

    if (!uuid) {
      return NextResponse.json(
        { error: "uuid is required" },
        { status: 400 }
      );
    }

    const status = await getPayloadStatus(uuid);

    return NextResponse.json({
      success: true,
      ...status,
    });

  } catch (error) {
    console.error("Xaman status check error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to check status" },
      { status: 500 }
    );
  }
} 