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

// Build NFT metadata for a cell
// NOTE: pass the bare Arweave transaction ID here, NOT a pre-built URL —
// this function calls arweaveUrl() internally. Passing an already-built
// URL causes a double-prefixed "https://arweave.net/https://arweave.net/..."
// bug in the resulting metadata image field.
export function buildCellMetadata(
  cellNumber: number,
  gridX: number,
  gridY: number,
  artworkArweaveId: string,
  artworkName: string = "Ominous Ripples",
  artistName: string = "Shepard Fairey",
  editionNumber: number = 373,
  editionSize: number = 500,
  totalSupply: number = 100000,
  gridCols: number = 400,
  gridRows: number = 250
): NFTMetadata {
  const paddedNumber = cellNumber.toString().padStart(4, "0");
  const purchaseDate = new Date().toISOString().split("T")[0];

  return {
    name: `${artworkName} — Cell #${paddedNumber}`,
    description:
      `A fractional certificate of ownership in ${artworkName}, ` +
      `a signed original work by ${artistName} (Edition ${editionNumber} of ${editionSize}). ` +
      `This NFT represents one cell of a ${gridCols}x${gridRows} grid overlay on the artwork, ` +
      "tokenized via the Patina Protocol on the XRP Ledger by Illiqua.",
    image: arweaveUrl(artworkArweaveId),
    external_url: arweaveUrl(artworkArweaveId),
    attributes: [
      { trait_type: "Artist",       value: artistName },
      { trait_type: "Artwork",      value: artworkName },
      { trait_type: "Edition",      value: `${editionNumber} of ${editionSize}` },
      { trait_type: "Signed",       value: "Yes" },
      { trait_type: "Cell Number",  value: cellNumber.toString() },
      { trait_type: "Grid X",       value: gridX.toString() },
      { trait_type: "Grid Y",       value: gridY.toString() },
      { trait_type: "Grid Size",    value: `${gridCols}x${gridRows}` },
      { trait_type: "Total Supply", value: totalSupply },
      { trait_type: "Protocol",     value: "Patina Protocol" },
      { trait_type: "Ledger",       value: "XRP Ledger" },
      { trait_type: "Purchase Date", value: purchaseDate },
    ],
  };
}