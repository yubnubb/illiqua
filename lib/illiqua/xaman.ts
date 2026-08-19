import "server-only";
import { XummSdk } from "xumm-sdk";

// Lazy client — only initialised at runtime
export function getXumm() {
  return new XummSdk(
    process.env.XUMM_API_KEY!,
    process.env.XUMM_API_SECRET!
  );
}

// Create a "Sign In" payload — used to connect a wallet (like a login)
export async function createSignInPayload(): Promise<{
  uuid: string;
  qrPng: string;
  deepLink: string;
  websocketUrl: string;
}> {
  const xumm = getXumm();

  const payload = await xumm.payload.create({
    txjson: {
      TransactionType: "SignIn",
    },
    options: {
      expire: 5,
    },
  });

  if (!payload) {
    throw new Error("Failed to create Xaman sign in payload");
  }

  return {
    uuid: payload.uuid,
    qrPng: payload.refs.qr_png,
    deepLink: payload.next.always,
    websocketUrl: payload.refs.websocket_status,
  };
}

// Check the status of a payload — has the user signed it?
// Still available as a fallback but no longer used by the main flows.
export async function getPayloadStatus(uuid: string): Promise<{
  signed: boolean;
  resolved: boolean;
  walletAddress: string | null;
}> {
  const xumm = getXumm();
  const result = await xumm.payload.get(uuid);

  if (!result) {
    return { signed: false, resolved: false, walletAddress: null };
  }

  const signed = result.meta.signed ?? false;
  const resolved = result.meta.resolved ?? false;
  const walletAddress = result.response?.account ?? null;

  return { signed, resolved, walletAddress };
}

// Create a payment payload — used when buying a cell
export async function createPaymentPayload(
  destinationAddress: string,
  amountXrp: number,
  memo?: string
): Promise<{
  uuid: string;
  qrPng: string;
  deepLink: string;
  websocketUrl: string;
}> {
  const xumm = getXumm();
  const amountDrops = (amountXrp * 1_000_000).toString();

  const payload = await xumm.payload.create({
    txjson: {
      TransactionType: "Payment",
      SourceTag: parseInt(process.env.XRPL_SOURCE_TAG ?? "0"),
      Destination: destinationAddress,
      Amount: amountDrops,
      ...(memo && {
        Memos: [
          {
            Memo: {
              MemoData: Buffer.from(memo, "utf-8").toString("hex").toUpperCase(),
            },
          },
        ],
      }),
    },
    options: {
      expire: 5,
    },
  });

  if (!payload) {
    throw new Error("Failed to create Xaman payment payload");
  }

  return {
    uuid: payload.uuid,
    qrPng: payload.refs.qr_png,
    deepLink: payload.next.always,
    websocketUrl: payload.refs.websocket_status,
  };
}

// Create an NFT offer accept payload — used to deliver minted NFT
export async function createAcceptOfferPayload(
  offerId: string
): Promise<{
  uuid: string;
  qrPng: string;
  deepLink: string;
  websocketUrl: string;
}> {
  const xumm = getXumm();

  const payload = await xumm.payload.create({
    txjson: {
      TransactionType: "NFTokenAcceptOffer",
      SourceTag: parseInt(process.env.XRPL_SOURCE_TAG ?? "0"),
      NFTokenSellOffer: offerId,
    },
    options: {
      expire: 10,
    },
  });

  if (!payload) {
    throw new Error("Failed to create Xaman accept offer payload");
  }

  return {
    uuid: payload.uuid,
    qrPng: payload.refs.qr_png,
    deepLink: payload.next.always,
    websocketUrl: payload.refs.websocket_status,
  };
}

// Create a buy-offer payload — the buyer offers to buy a specific NFT
// directly from its current owner (the charity). No Flags field —
// omitting tfSellNFToken (flag value 1) is what makes this a buy offer
// rather than a sell offer. Illiqua's broker-accept step settles it
// afterward; there's no separate "accept" step on the buyer's side
// anymore under this model.
export async function createBuyOfferPayload(
  nftTokenId: string,
  ownerAddress: string,
  amountXrp: number
): Promise<{
  uuid: string;
  qrPng: string;
  deepLink: string;
  websocketUrl: string;
}> {
  const xumm = getXumm();
  const amountDrops = (amountXrp * 1_000_000).toString();

  const payload = await xumm.payload.create({
    txjson: {
      TransactionType: "NFTokenCreateOffer",
      SourceTag: parseInt(process.env.XRPL_SOURCE_TAG ?? "0"),
      NFTokenID: nftTokenId,
      Amount: amountDrops,
      Owner: ownerAddress,
    },
    options: {
      expire: 5,
    },
  });

  if (!payload) {
    throw new Error("Failed to create Xaman buy offer payload");
  }

  return {
    uuid: payload.uuid,
    qrPng: payload.refs.qr_png,
    deepLink: payload.next.always,
    websocketUrl: payload.refs.websocket_status,
  };
}

// Same shape as getPayloadStatus, but also returns the transaction hash —
// needed afterward to look up the actual on-chain offer ID the
// broker-accept step requires. Xaman only returns the signed tx hash, not
// the resulting offer's ledger index.
export async function getBuyOfferPayloadStatus(uuid: string): Promise<{
  signed: boolean;
  resolved: boolean;
  walletAddress: string | null;
  txHash: string | null;
}> {
  const xumm = getXumm();
  const result = await xumm.payload.get(uuid);

  if (!result) {
    return { signed: false, resolved: false, walletAddress: null, txHash: null };
  }

  const signed = result.meta.signed ?? false;
  const resolved = result.meta.resolved ?? false;
  const walletAddress = result.response?.account ?? null;
  const txHash = result.response?.txid ?? null;

  return { signed, resolved, walletAddress, txHash };
}