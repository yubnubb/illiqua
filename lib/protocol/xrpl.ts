import "server-only";
import {
  Client,
  Wallet,
  NFTokenMint,
  convertStringToHex,
  NFTokenCreateOffer,
  NFTokenAcceptOffer,
} from "xrpl";
import { logMintEvent } from "@/lib/protocol/mint-log";

// Network config
const XRPL_NETWORK = process.env.XRPL_NETWORK!;
const ISSUER_SEED = process.env.XRPL_ISSUER_WALLET_SEED!;

// Transfer fee — 3% royalty on secondary sales (value is in 1/100000ths)
// 3% = 3000
const TRANSFER_FEE = 3000;

// Taxon — identifies all Illiqua NFTs on XRPL
// Use a fixed number to group the entire collection
const ILLIQUA_TAXON = 1337;

// Extra ledgers of buffer before a transaction expires.
// Testnet closes ledgers every ~3-4s; the default buffer via autofill is too
// tight when there's any delay before submission. 15 gives ~45-60s of headroom.
const LEDGER_BUFFER = 15;

// Sell offer price — same env var that app/api/buy/route.ts reads for the
// payment payload, so the two amounts can never drift out of sync.
const PRICE_XRP_DROPS = String(Math.round(Number(process.env.NEXT_PUBLIC_TOKEN_PRICE_XRP ?? 2) * 1_000_000));

// Connect to XRPL
export async function getClient(): Promise<Client> {
  const client = new Client(XRPL_NETWORK, {
    connectionTimeout: 10000,
  });
  await client.connect();
  return client;
}

// Get issuer wallet from seed
export function getIssuerWallet(): Wallet {
  return Wallet.fromSeed(ISSUER_SEED);
}

// Mint a single NFT for a cell
export async function mintCellNFT(
  metadataIpfsUrl: string,
  destinationWallet: string,
  cellNumber: number,
  saleAmountXrp?: number
): Promise<MintResult> {
  const client = await getClient();

  try {
    const issuer = getIssuerWallet();

    // Convert IPFS URL to hex for XRPL URI field
    const uri = convertStringToHex(metadataIpfsUrl);

    // Build the NFTokenMint transaction
    const mintTx: NFTokenMint = {
      TransactionType: "NFTokenMint",
      SourceTag: parseInt(process.env.XRPL_SOURCE_TAG ?? "0"),
      Account: issuer.address,
      URI: uri,
      Flags: 8, // tfTransferable — allows secondary market trading
      TransferFee: TRANSFER_FEE,
      NFTokenTaxon: ILLIQUA_TAXON,
    };

    // Autofill with extended ledger buffer, then sign
    const prepared = await client.autofill(mintTx, LEDGER_BUFFER);
    const signed = issuer.sign(prepared);

    await logMintEvent({
      stage: "mint_submitted",
      destinationWallet,
      cellNumber,
      mintTxHash: signed.hash,
    });

    // Submit and wait for validation
    const result = await client.submitAndWait(signed.tx_blob);
    const meta = result.result.meta as unknown as Record<string, unknown>;
    const txResult = meta?.["TransactionResult"] as string | undefined;

    if (txResult !== "tesSUCCESS") {
      await logMintEvent({
        stage: "mint_failed",
        destinationWallet,
        cellNumber,
        mintTxHash: signed.hash,
        error: `Mint transaction result: ${txResult ?? "unknown"}`,
      });
      throw new Error(`Mint transaction failed: ${txResult ?? "unknown"}`);
    }

    // Extract the NFT token ID from transaction metadata
    const nftTokenId = extractNFTTokenId(meta);

    if (!nftTokenId) {
      await logMintEvent({
        stage: "mint_failed",
        destinationWallet,
        cellNumber,
        mintTxHash: signed.hash,
        error: "Could not extract NFT token ID from transaction",
      });
      throw new Error("Could not extract NFT token ID from transaction");
    }

    await logMintEvent({
      stage: "mint_succeeded",
      destinationWallet,
      cellNumber,
      mintTxHash: signed.hash,
      nftTokenId,
    });

    // Now create a sell offer for 1 XRP to the buyer
    const saleAmountDrops = saleAmountXrp
      ? String(Math.round(saleAmountXrp * 1_000_000))
      : PRICE_XRP_DROPS;

    let offerResult: { txHash: string; offerId: string };
    try {
      offerResult = await createSellOffer(
        client,
        issuer,
        nftTokenId,
        destinationWallet,
        saleAmountDrops
      );
    } catch (offerError) {
      // CRITICAL: NFT minted successfully but offer creation failed.
      // The NFT now sits unclaimed in the issuer wallet — log loudly
      // so it can be recovered manually (resend an offer for this nftTokenId).
      await logMintEvent({
        stage: "offer_failed_orphaned_nft",
        destinationWallet,
        cellNumber,
        mintTxHash: signed.hash,
        nftTokenId,
        error:
          offerError instanceof Error
            ? offerError.message
            : "Unknown error creating sell offer",
      });
      throw offerError;
    }

    await logMintEvent({
      stage: "offer_succeeded",
      destinationWallet,
      cellNumber,
      mintTxHash: signed.hash,
      nftTokenId,
      offerTxHash: offerResult.txHash,
      offerId: offerResult.offerId,
    });

    return {
      success: true,
      nftTokenId,
      mintTxHash: signed.hash,
      offerTxHash: offerResult.txHash,
      offerId: offerResult.offerId,
    };
  } finally {
    await client.disconnect();
  }
}

// Create a sell offer so buyer can accept and receive NFT
async function createSellOffer(
  client: Client,
  issuer: Wallet,
  nftTokenId: string,
  destinationWallet: string,
  amountDrops: string = PRICE_XRP_DROPS
): Promise<{ txHash: string; offerId: string }> {
  const offerTx: NFTokenCreateOffer = {
    TransactionType: "NFTokenCreateOffer",
    SourceTag: parseInt(process.env.XRPL_SOURCE_TAG ?? "0"),
    Account: issuer.address,
    NFTokenID: nftTokenId,
    Amount: amountDrops, // drops — buyer's chosen contribution, defaults to NEXT_PUBLIC_TOKEN_PRICE_XRP
    Flags: 1, // tfSellNFToken
    Destination: destinationWallet,
  };

  const prepared = await client.autofill(offerTx, LEDGER_BUFFER);
  const signed = issuer.sign(prepared);
  const result = await client.submitAndWait(signed.tx_blob);

  const meta = result.result.meta as unknown as Record<string, unknown>;
  const txResult = meta?.["TransactionResult"] as string | undefined;

  if (txResult !== "tesSUCCESS") {
    throw new Error(`Sell offer transaction failed: ${txResult ?? "unknown"}`);
  }

  const offerId = extractOfferId(meta);

  return {
    txHash: signed.hash,
    offerId: offerId ?? "",
  };
}

// Accept a sell offer — called when buyer confirms purchase
export async function acceptSellOffer(
  buyerSeed: string,
  offerId: string
): Promise<AcceptResult> {
  const client = await getClient();

  try {
    const buyer = Wallet.fromSeed(buyerSeed);

    const acceptTx: NFTokenAcceptOffer = {
      TransactionType: "NFTokenAcceptOffer",
      SourceTag: parseInt(process.env.XRPL_SOURCE_TAG ?? "0"),
      Account: buyer.address,
      NFTokenSellOffer: offerId,
    };

    const prepared = await client.autofill(acceptTx, LEDGER_BUFFER);
    const signed = buyer.sign(prepared);
    const result = await client.submitAndWait(signed.tx_blob);

    const meta = result.result.meta as unknown as Record<string, unknown>;
    const success = meta?.["TransactionResult"] === "tesSUCCESS";

    return {
      success,
      txHash: signed.hash,
    };
  } finally {
    await client.disconnect();
  }
}

// Resend a sell offer for an already-minted NFT that never got delivered
// (recovery path for "offer_failed_orphaned_nft" entries in mint_logs)
export async function resendOfferForOrphanedNFT(
  nftTokenId: string,
  destinationWallet: string
): Promise<{ txHash: string; offerId: string }> {
  const client = await getClient();

  try {
    const issuer = getIssuerWallet();
    const offerResult = await createSellOffer(
      client,
      issuer,
      nftTokenId,
      destinationWallet
    );

    await logMintEvent({
      stage: "offer_succeeded",
      destinationWallet,
      nftTokenId,
      offerTxHash: offerResult.txHash,
      offerId: offerResult.offerId,
    });

    return offerResult;
  } finally {
    await client.disconnect();
  }
}

// Get all NFTs owned by a wallet
export async function getNFTsByWallet(
  walletAddress: string
): Promise<XRPLNFToken[]> {
  const client = await getClient();

  try {
    const response = await client.request({
      command: "account_nfts",
      account: walletAddress,
      limit: 400,
    });

    // Filter to only Illiqua NFTs by taxon
    const nfts = response.result.account_nfts.filter(
      (nft) => nft.NFTokenTaxon === ILLIQUA_TAXON
    );

    return nfts.map((nft) => ({
      nftTokenId: nft.NFTokenID,
      uri: nft.URI ? hexToString(nft.URI) : null,
      taxon: nft.NFTokenTaxon,
      transferFee:
        ((nft as unknown as Record<string, unknown>)["TransferFee"] as number) ?? 0,
      flags: nft.Flags,
    }));
  } finally {
    await client.disconnect();
  }
}

// Generate a fresh testnet wallet with funding
export async function generateTestnetWallet(): Promise<{
  address: string;
  seed: string;
  balance: string;
}> {
  const client = await getClient();

  try {
    const { wallet, balance } = await client.fundWallet();
    return {
      address: wallet.address,
      seed: wallet.seed ?? "",
      balance: balance.toString(),
    };
  } finally {
    await client.disconnect();
  }
}

// Get XRP balance for a wallet
export async function getWalletBalance(address: string): Promise<string> {
  const client = await getClient();

  try {
    const response = await client.request({
      command: "account_info",
      account: address,
      ledger_index: "validated",
    });

    const drops = response.result.account_data.Balance;
    const xrp = (parseInt(drops) / 1_000_000).toFixed(2);
    return xrp;
  } finally {
    await client.disconnect();
  }
}

// Extract NFT token ID from mint transaction metadata
function extractNFTTokenId(meta: Record<string, unknown>): string | null {
  const nodes = meta["AffectedNodes"] as Array<Record<string, unknown>>;
  if (!nodes) return null;

  // First priority — ModifiedNode diff (most reliable, handles page reorganizations)
  for (const node of nodes) {
    const modified = node["ModifiedNode"] as Record<string, unknown> | undefined;
    if (modified?.LedgerEntryType === "NFTokenPage") {
      const finalFields = modified["FinalFields"] as Record<string, unknown>;
      const previousFields = modified["PreviousFields"] as Record<string, unknown>;
      const finalTokens = finalFields?.["NFTokens"] as Array<Record<string, unknown>>;
      const prevTokens = previousFields?.["NFTokens"] as Array<Record<string, unknown>>;

      if (finalTokens && prevTokens) {
        const newToken = finalTokens.find(
          (ft) =>
            !prevTokens.some(
              (pt) =>
                (pt["NFToken"] as Record<string, unknown>)?.["NFTokenID"] ===
                (ft["NFToken"] as Record<string, unknown>)?.["NFTokenID"]
            )
        );
        if (newToken) {
          const nftoken = newToken["NFToken"] as Record<string, unknown>;
          return nftoken?.["NFTokenID"] as string;
        }
      }
    }
  }

  // Second priority — CreatedNode (only when a brand new NFTokenPage was created)
  // In this case the page has exactly one token — the newly minted one
  for (const node of nodes) {
    const created = node["CreatedNode"] as Record<string, unknown> | undefined;
    if (created?.LedgerEntryType === "NFTokenPage") {
      const newFields = created["NewFields"] as Record<string, unknown>;
      const tokens = newFields?.["NFTokens"] as Array<Record<string, unknown>>;
      if (tokens?.length === 1) {
        const token = tokens[0] as Record<string, unknown>;
        const nftoken = token["NFToken"] as Record<string, unknown>;
        return nftoken?.["NFTokenID"] as string;
      }
    }
  }

  return null;
}

// Extract offer ID from NFTokenCreateOffer metadata
function extractOfferId(meta: Record<string, unknown>): string | null {
  const nodes = meta["AffectedNodes"] as Array<Record<string, unknown>>;
  if (!nodes) return null;

  for (const node of nodes) {
    const created = node["CreatedNode"] as Record<string, unknown> | undefined;
    if (created?.LedgerEntryType === "NFTokenOffer") {
      return created["LedgerIndex"] as string;
    }
  }

  return null;
}

// Convert hex URI back to string
function hexToString(hex: string): string {
  let str = "";
  for (let i = 0; i < hex.length; i += 2) {
    str += String.fromCharCode(parseInt(hex.substring(i, i + 2), 16));
  }
  return str;
}

// Types
export type MintResult = {
  success: boolean;
  nftTokenId: string;
  mintTxHash: string;
  offerTxHash: string;
  offerId: string;
};

export type AcceptResult = {
  success: boolean;
  txHash: string;
};

export type XRPLNFToken = {
  nftTokenId: string;
  uri: string | null;
  taxon: number;
  transferFee: number;
  flags: number;
};

// Given a transaction hash, look up the resulting NFTokenOffer's ledger
// index. Used after a buyer signs a buy-offer payload via Xaman — Xaman
// only returns the transaction hash, not the resulting offer's on-ledger
// ID, so this looks it up directly the same way mint results already are.
// Reuses the existing extractOfferId() already in this file.
export async function getOfferIdFromTxHash(txHash: string): Promise<string | null> {
  const client = await getClient();
  try {
    // meta only exists once the transaction is included in a validated
    // ledger — Xaman reporting "signed" just means submitted, not yet
    // validated. Retry rather than crash on the first check, same
    // reasoning as the Xaman payload status retry.
    let meta: Record<string, unknown> | undefined;
    let attempts = 0;
    while (!meta && attempts < 5) {
      const result = await client.request({
        command: "tx",
        transaction: txHash,
      });
      meta = result.result.meta as unknown as Record<string, unknown> | undefined;
      if (!meta) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
      attempts++;
    }
 
    if (!meta) return null;
    return extractOfferId(meta);
  } finally {
    await client.disconnect();
  }
}