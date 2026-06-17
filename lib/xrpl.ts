import {
  Client,
  Wallet,
  NFTokenMint,
  convertStringToHex,
  NFTokenCreateOffer,
  NFTokenAcceptOffer,
} from "xrpl";

// Network config
const XRPL_NETWORK = process.env.XRPL_NETWORK!;
const ISSUER_SEED = process.env.XRPL_ISSUER_WALLET_SEED!;

// Transfer fee — 3% royalty on secondary sales (value is in 1/100000ths)
// 3% = 3000
const TRANSFER_FEE = 3000;

// Taxon — identifies all Illiqua NFTs on XRPL
// Use a fixed number to group the entire collection
const ILLIQUA_TAXON = 1337;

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
  destinationWallet: string
): Promise<MintResult> {
  const client = await getClient();

  try {
    const issuer = getIssuerWallet();

    // Convert IPFS URL to hex for XRPL URI field
    const uri = convertStringToHex(metadataIpfsUrl);

    // Build the NFTokenMint transaction
    const mintTx: NFTokenMint = {
      TransactionType: "NFTokenMint",
      Account: issuer.address,
      URI: uri,
      Flags: 8, // tfTransferable — allows secondary market trading
      TransferFee: TRANSFER_FEE,
      NFTokenTaxon: ILLIQUA_TAXON,
    };

    // Autofill and sign
    const prepared = await client.autofill(mintTx);
    const signed = issuer.sign(prepared);

    // Submit and wait for validation
    const result = await client.submitAndWait(signed.tx_blob);

    if (result.result.meta && typeof result.result.meta === "object") {
      const meta = result.result.meta as unknown as Record<string, unknown>;

      // Extract the NFT token ID from transaction metadata
      const nftTokenId = extractNFTTokenId(meta);

      if (!nftTokenId) {
        throw new Error("Could not extract NFT token ID from transaction");
      }

      // Now create a sell offer for 1 XRP to the buyer
      const offerResult = await createSellOffer(
        client,
        issuer,
        nftTokenId,
        destinationWallet
      );

      return {
        success: true,
        nftTokenId,
        mintTxHash: signed.hash,
        offerTxHash: offerResult.txHash,
        offerId: offerResult.offerId,
      };
    }

    throw new Error("Mint transaction failed");
  } finally {
    await client.disconnect();
  }
}

// Create a sell offer so buyer can accept and receive NFT
async function createSellOffer(
  client: Client,
  issuer: Wallet,
  nftTokenId: string,
  destinationWallet: string
): Promise<{ txHash: string; offerId: string }> {
  const offerTx: NFTokenCreateOffer = {
    TransactionType: "NFTokenCreateOffer",
    Account: issuer.address,
    NFTokenID: nftTokenId,
    Amount: "1000000", // 1 XRP in drops
    Flags: 1, // tfSellNFToken
    Destination: destinationWallet,
  };

  const prepared = await client.autofill(offerTx);
  const signed = issuer.sign(prepared);
  const result = await client.submitAndWait(signed.tx_blob);

  const meta = result.result.meta as unknown as Record<string, unknown>;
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
      Account: buyer.address,
      NFTokenSellOffer: offerId,
    };

    const prepared = await client.autofill(acceptTx);
    const signed = buyer.sign(prepared);
    const result = await client.submitAndWait(signed.tx_blob);

    const success =
      typeof result.result.meta === "object" &&
      result.result.meta !== null &&
      // AFTER
        (result.result.meta as unknown as Record<string, unknown>)["TransactionResult"] ===
        "tesSUCCESS";

    return {
      success,
      txHash: signed.hash,
    };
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
      transferFee: (nft as unknown as Record<string, unknown>)["TransferFee"] as number ?? 0,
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
function extractNFTTokenId(
  meta: Record<string, unknown>
): string | null {
  const nodes = meta["AffectedNodes"] as Array<Record<string, unknown>>;
  if (!nodes) return null;

  for (const node of nodes) {
    const created = node["CreatedNode"] as Record<string, unknown> | undefined;
    if (created?.LedgerEntryType === "NFTokenPage") {
      const newFields = created["NewFields"] as Record<string, unknown>;
      const tokens = newFields?.["NFTokens"] as Array<
        Record<string, unknown>
      >;
      if (tokens?.length > 0) {
        const token = tokens[tokens.length - 1] as Record<string, unknown>;
        const nftoken = token["NFToken"] as Record<string, unknown>;
        return nftoken?.["NFTokenID"] as string;
      }
    }

    const modified = node["ModifiedNode"] as
      | Record<string, unknown>
      | undefined;
    if (modified?.LedgerEntryType === "NFTokenPage") {
      const finalFields = modified["FinalFields"] as Record<string, unknown>;
      const previousFields = modified["PreviousFields"] as Record<
        string,
        unknown
      >;
      const finalTokens = finalFields?.["NFTokens"] as Array<
        Record<string, unknown>
      >;
      const prevTokens = previousFields?.["NFTokens"] as Array<
        Record<string, unknown>
      >;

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