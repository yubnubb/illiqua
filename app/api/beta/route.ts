export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();

    if (!password || typeof password !== "string") {
      return NextResponse.json(
        { error: "Password required" },
        { status: 400 }
      );
    }

    const storedHash = process.env.BETA_PASSWORD_HASH;
    if (!storedHash) {
      console.error("BETA_PASSWORD_HASH env var not set");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    // Hash the submitted password and compare server-side
    // The plain text password never exists in client-side code
    const submittedHash = createHash("sha256")
      .update(password.trim())
      .digest("hex");

    if (submittedHash !== storedHash) {
      // Artificial delay to slow brute force attempts
      await new Promise((r) => setTimeout(r, 500));
      return NextResponse.json(
        { error: "Invalid password" },
        { status: 401 }
      );
    }

    // Password correct — set an httpOnly cookie
    // httpOnly = JS in the browser cannot read or modify this cookie
    // secure = only sent over HTTPS
    // sameSite = strict prevents CSRF
    const response = NextResponse.json({ success: true });
    response.cookies.set("beta_access", "granted", {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;

  } catch (error) {
    console.error("Beta gate error:", error);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}

// Check if current request has a valid beta access cookie
export async function GET(request: NextRequest) {
  const cookie = request.cookies.get("beta_access");
  const granted = cookie?.value === "granted";
  return NextResponse.json({ granted });
}