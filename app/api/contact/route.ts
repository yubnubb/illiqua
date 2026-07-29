// Run in Supabase SQL editor before deploying:
// CREATE TABLE contact_submissions (
//   id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
//   name text NOT NULL,
//   email text NOT NULL,
//   message text NOT NULL,
//   created_at timestamp without time zone DEFAULT now()
// );

export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";
import { Resend } from "resend";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim();
    const message = (body.message ?? "").trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are all required" },
        { status: 400 }
      );
    }

    // ── Store the submission in Supabase ──────────────────────────────────
    // Non-fatal: the email send is the primary action, so a DB failure is
    // logged but does not block the response.
    try {
      const db = getSupabaseAdmin();
      const { error: dbError } = await db
        .from("contact_submissions")
        .insert({ name, email, message });

      if (dbError) {
        console.error("Contact submission insert error:", dbError.message);
      }
    } catch (dbError) {
      console.error("Contact submission insert error:", dbError);
    }

    // ── Send notification email via Resend ─────────────────────────────────
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);

      await resend.emails.send({
        from: "Illiqua <admin@illiqua.art>",
        to: "admin@illiqua.art",
        subject: `New contact message from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}\n\n---\nSent from the Illiqua contact form at illiqua.art`,
      });
    } catch (emailError) {
      console.error("Resend email error:", emailError);
      return NextResponse.json(
        { error: "Failed to send message" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("Contact error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
