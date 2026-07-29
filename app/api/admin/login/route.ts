export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();

    if (!password || typeof password !== "string") {
      return NextResponse.json(
        { error: "Password required" },
        { status: 400 }
      );
    }

    if (!process.env.ADMIN_SECRET || password !== process.env.ADMIN_SECRET) {
      return NextResponse.json(
        { error: "Invalid password" },
        { status: 401 }
      );
    }

    // Cookie holds an HMAC of a fixed payload signed with ADMIN_SECRET, not
    // the raw secret and not a guessable static string — only someone who
    // knows ADMIN_SECRET can produce a value that verifies on the server.
    const token = createHmac("sha256", process.env.ADMIN_SECRET)
      .update("admin")
      .digest("hex");

    const response = NextResponse.json({ success: true });
    response.cookies.set("admin_access", token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 hours
      path: "/",
    });

    return response;

  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
