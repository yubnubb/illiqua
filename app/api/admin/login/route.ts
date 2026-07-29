export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";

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

    // Cookie holds a fixed sentinel, not the raw ADMIN_SECRET — same pattern
    // as beta_access in app/api/beta/route.ts. httpOnly keeps it unreadable
    // from client JS regardless of the value stored.
    const response = NextResponse.json({ success: true });
    response.cookies.set("admin_access", "granted", {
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
