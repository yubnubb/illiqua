export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { isValidClassicAddress, AccountSetAsfFlags } from "xrpl";
import { getClient, getIssuerWallet } from "@/lib/protocol/xrpl";
import { getSupabaseAdmin } from "@/lib/illiqua/supabase-admin";

export async function POST(request: NextRequest) {
  // Deliberately NOT the beta_access cookie used elsewhere in the admin
  // area. This grants a wallet real, standing authority to mint under
  // Illiqua's issuer identity — a much bigger blast radius than the
  // read-only stats dashboard, so it needs its own, more tightly held
  // secret rather than the shared beta password.
  const adminSecret = request.headers.get("x-admin-secret");
  if (!adminSecret || adminSecret !== process.env.ADMIN_API_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { charityAddress } = body as { charityAddress?: string };

    if (!charityAddress || !isValidClassicAddress(charityAddress)) {
      return NextResponse.json(
        { error: "A valid charityAddress is required" },
        { status: 400 }
      );
    }

    const client = await getClient();

    try {
      const issuer = getIssuerWallet();

      // Note: NFTokenMinter is a single field on the issuer account — only
      // one address can hold this authorization at a time. Submitting this
      // again with a different address silently replaces whichever charity
      // held it before. Fine for a single active campaign; worth adding a
      // check here before this ever supports concurrent campaigns.
      const authorizeTx = {
        TransactionType: "AccountSet" as const,
        Account: issuer.address,
        NFTokenMinter: charityAddress,
        SetFlag: AccountSetAsfFlags.asfAuthorizedNFTokenMinter,
        SourceTag: parseInt(process.env.XRPL_SOURCE_TAG ?? "0"),
      };

      const prepared = await client.autofill(authorizeTx);
      const signed = issuer.sign(prepared);
      const result = await client.submitAndWait(signed.tx_blob);

      const meta = result.result.meta as unknown as Record<string, unknown>;
      const txResult = meta?.["TransactionResult"] as string | undefined;

      if (txResult !== "tesSUCCESS") {
        return NextResponse.json(
          { error: `AccountSet failed: ${txResult ?? "unknown"}` },
          { status: 500 }
        );
      }

      // These columns already exist from the broker-architecture migration.
      const db = getSupabaseAdmin();
      await db
        .from("artwork")
        .update({
          charity_wallet_address: charityAddress,
          authorized_minter_tx_hash: signed.hash,
          authorized_minter_at: new Date().toISOString(),
        })
        .eq("slug", "ominous-ripples");

      return NextResponse.json({
        success: true,
        issuer: issuer.address,
        charityAddress,
        txHash: signed.hash,
      });
    } finally {
      await client.disconnect();
    }
  } catch (error) {
    console.error("authorize-minter error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Authorization failed" },
      { status: 500 }
    );
  }
}