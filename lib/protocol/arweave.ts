import "server-only";
import Arweave from "@irys/arweave";

// Initialise Arweave client
const arweave = new Arweave({ url: "https://arweave.net" });

// Upload data to Arweave permanently
export async function uploadToArweave(
  data: Buffer | string,
  contentType: string,
  tags?: Record<string, string>
): Promise<string> {
  const key = JSON.parse(process.env.ARWEAVE_KEY!);

  const transaction = await arweave.createTransaction({ data }, key);

  // Content type tag
  transaction.addTag("Content-Type", contentType);

  // App identification tags
  transaction.addTag("App-Name", "Illiqua");
  transaction.addTag("Protocol", "Patina-Protocol");
  transaction.addTag("Version", "1.0.0");

  // Any additional tags
  if (tags) {
    Object.entries(tags).forEach(([name, value]) => {
      transaction.addTag(name, value);
    });
  }

  // Sign and post
  await arweave.transactions.sign(transaction, key);
  const response = await arweave.transactions.post(transaction);

  if (response.status !== 200 && response.status !== 202) {
    throw new Error(
      `Arweave upload failed with status ${response.status}: ${response.statusText}`
    );
  }

  return transaction.id;
}

// Upload NFT metadata JSON to Arweave
export async function uploadMetadataToArweave(
  metadata: NFTMetadata
): Promise<string> {
  const json = JSON.stringify(metadata);
  const buffer = Buffer.from(json, "utf-8");

  return uploadToArweave(buffer, "application/json", {
    "NFT-Name": metadata.name,
    "NFT-Protocol": "Patina-Protocol",
  });
}

// Build permanent Arweave URL
export function arweaveUrl(txId: string): string {
  return `https://arweave.net/${txId}`;
}


// NFT Metadata type
export type NFTMetadata = {
  name: string;
  description: string;
  image: string;
  external_url: string;
  attributes: NFTAttribute[];
};

export type NFTAttribute = {
  trait_type: string;
  value: string | number;
};

// Build NFT metadata for a cell.
//
// No artwork/artist parameters at all — unlike the previous version,
// which accepted them but never used them (a silent trap: any future
// caller that forgot to pass a value would fall back to a hardcoded
// default, "Ominous Ripples"/"Shepard Fairey"/100000, with no error).
// Every value here is required, with no defaults, so a caller is forced
// to supply the real numbers for whichever campaign this is — nothing
// campaign-specific should ever be assumed inside a shared function.
export function buildCellMetadata(
  cellNumber: number,
  gridX: number,
  gridY: number,
  artworkArweaveId: string,
  totalSupply: number,
  gridCols: number,
  gridRows: number
): NFTMetadata {
  const paddedNumber = cellNumber.toString().padStart(4, "0");
  const purchaseDate = new Date().toISOString().split("T")[0];
  const ownershipPct = (100 / totalSupply).toFixed(3);

  return {
    // Middot separator, not an em-dash — matches the certificate's own
    // "PATINA PROTOCOL · XRP LEDGER" styling, and avoids the character-
    // encoding issue an em-dash caused in the previous version.
    name: `Illiqua Donation Certificate \u00B7 Cell #${paddedNumber}`,
    description:
      "A permanent, on-chain record of a charitable contribution made " +
      "through the Patina Protocol. This certificate does not confer " +
      "ownership, equity, or any legal interest in any underlying artwork, " +
      "and does not constitute an investment, security, or financial " +
      "instrument of any kind.",
    image: arweaveUrl(artworkArweaveId),
    external_url: arweaveUrl(artworkArweaveId),
    attributes: [
      { trait_type: "Share of Raise", value: `${ownershipPct}%` },
      { trait_type: "Total Supply", value: totalSupply },
      { trait_type: "Issued", value: purchaseDate },
      { trait_type: "Ledger", value: "XRP Ledger" },
      { trait_type: "Cell Number", value: cellNumber.toString() },
      { trait_type: "Grid X", value: gridX.toString() },
      { trait_type: "Grid Y", value: gridY.toString() },
      { trait_type: "Grid Size", value: `${gridCols}x${gridRows}` },
      { trait_type: "Protocol", value: "Patina Protocol" },
    ],
  };
}
