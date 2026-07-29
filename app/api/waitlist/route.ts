export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";
import { Resend } from "resend";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = (body.email ?? "").trim().toLowerCase();

    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 }
      );
    }

    // ── Insert into Supabase ──────────────────────────────────────────────
    const db = getSupabaseAdmin();

    const { error: dbError } = await db
      .from("waitlist")
      .upsert({ email, source: "landing" }, { onConflict: "email" });

    if (dbError) {
      console.error("Waitlist insert error:", dbError.message);
      return NextResponse.json(
        { error: "Failed to join waitlist" },
        { status: 500 }
      );
    }

    // ── Send confirmation email via Resend ────────────────────────────────
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);

      await resend.emails.send({
        from: "Illiqua <admin@illiqua.art>",
        to: email,
        subject: "You are on the Illiqua waitlist",
        html: `
          <!DOCTYPE html>
          <html>
            <body style="background:#0a0a08;margin:0;padding:40px 20px;font-family:'Courier New',monospace;">
              <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;">
                <tr>
                  <td style="border:1px solid rgba(255,215,0,0.5);padding:48px 40px;background:#0a0a08;">

                    <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.3em;color:rgba(255,215,0,0.85);text-transform:uppercase;">
                      Illiqua
                    </p>
                    <p style="margin:0 0 32px;font-size:10px;letter-spacing:0.2em;color:rgba(255,255,255,0.28);text-transform:uppercase;">
                      Patina Protocol · XRP Ledger
                    </p>

                    <p style="margin:0 0 24px;font-size:22px;font-style:italic;color:#f5f0e8;font-family:Georgia,serif;line-height:1.3;">
                      Ominous Ripples
                    </p>

                    <p style="margin:0 0 28px;font-size:12px;color:rgba(255,255,255,0.55);line-height:1.8;letter-spacing:0.04em;">
                      You are on the waitlist.<br/>
                      We will be in touch when your access is ready.
                    </p>

                    <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(255,255,255,0.08);padding-top:24px;margin-top:8px;">
                      <tr>
                        <td style="font-size:10px;color:rgba(255,255,255,0.27);letter-spacing:0.1em;">ARTWORK</td>
                        <td style="font-size:11px;color:rgba(255,255,255,0.65);text-align:right;">Ominous Ripples</td>
                      </tr>
                      <tr>
                        <td style="font-size:10px;color:rgba(255,255,255,0.27);letter-spacing:0.1em;padding-top:12px;">ARTIST</td>
                        <td style="font-size:11px;color:rgba(255,255,255,0.65);text-align:right;padding-top:12px;">Shepard Fairey</td>
                      </tr>
                      <tr>
                        <td style="font-size:10px;color:rgba(255,255,255,0.27);letter-spacing:0.1em;padding-top:12px;">EDITION</td>
                        <td style="font-size:11px;color:rgba(255,255,255,0.65);text-align:right;padding-top:12px;">373 of 500 · Signed Original</td>
                      </tr>
                      <tr>
                        <td style="font-size:10px;color:rgba(255,255,255,0.27);letter-spacing:0.1em;padding-top:12px;">PRICE</td>
                        <td style="font-size:11px;color:rgba(255,255,255,0.65);text-align:right;padding-top:12px;">2 XRP per cell</td>
                      </tr>
                    </table>

                    <p style="margin:32px 0 0;font-size:10px;color:rgba(255,255,255,0.16);letter-spacing:0.1em;text-align:center;">
                      ILLIQUA.ART
                    </p>

                  </td>
                </tr>
              </table>
            </body>
          </html>
        `,
      });
    } catch (emailError) {
      // Email failure should not fail the waitlist signup
      console.error("Resend email error:", emailError);
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("Waitlist error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}