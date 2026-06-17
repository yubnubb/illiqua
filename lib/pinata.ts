const PINATA_JWT = process.env.PINATA_JWT!;
const PINATA_GATEWAY = "https://gateway.pinata.cloud/ipfs";

// Upload a file buffer to IPFS via Pinata
export async function uploadFileToPinata(
  fileBuffer: Buffer,
  filename: string,
  mimeType: string
): Promise<string> {
  const formData = new FormData();

  const blob = new Blob([new Uint8Array(fileBuffer)], { type: mimeType });
  formData.append("file", blob, filename);

  const metadata = JSON.stringify({ name: filename });
  formData.append("pinataMetadata", metadata);

  const options = JSON.stringify({ cidVersion: 1 });
  formData.append("pinataOptions", options);

  const response = await fetch(
    "https://api.pinata.cloud/pinning/pinFileToIPFS",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PINATA_JWT}`,
      },
      body: formData,
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Pinata upload failed: ${error}`);
  }

  const data = await response.json();
  return data.IpfsHash as string;
}

// Upload JSON metadata to IPFS via Pinata
export async function uploadMetadataToPinata(
  metadata: NFTMetadata,
  name: string
): Promise<string> {
  const response = await fetch(
    "https://api.pinata.cloud/pinning/pinJSONToIPFS",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PINATA_JWT}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        pinataContent: metadata,
        pinataMetadata: { name },
        pinataOptions: { cidVersion: 1 },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Pinata metadata upload failed: ${error}`);
  }

  const data = await response.json();
  return data.IpfsHash as string;
}

// Build IPFS gateway URL from hash
export function ipfsUrl(hash: string): string {
  return `${PINATA_GATEWAY}/${hash}`;
}

// NFT Metadata type following OpenSea/XRPL standard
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
export function buildCellMetadata(
  cellNumber: number,
  gridX: number,
  gridY: number,
  cellImageHash: string,
  masterImageHash: string
): NFTMetadata {
  return {
    name: `Ominous Ripples — Cell #${cellNumber.toString().padStart(7, "0")}`,
    description:
      "A fractional certificate of ownership in Ominous Ripples, " +
      "a signed original work by Shepard Fairey (Edition 1 of 500). " +
      "This NFT represents one cell of a 1000x1000 grid overlay on the artwork, " +
      "tokenized via the Patina Protocol on the XRP Ledger by Illiqua.",
    image: ipfsUrl(cellImageHash),
    external_url: `https://illiqua.art/cell/${cellNumber}`,
    attributes: [
      { trait_type: "Artist", value: "Shepard Fairey" },
      { trait_type: "Artwork", value: "Ominous Ripples" },
      { trait_type: "Edition", value: "1 of 500" },
      { trait_type: "Cell Number", value: cellNumber },
      { trait_type: "Grid X", value: gridX },
      { trait_type: "Grid Y", value: gridY },
      { trait_type: "Grid Size", value: "1000x1000" },
      { trait_type: "Total Supply", value: 1000000 },
      { trait_type: "Protocol", value: "Patina Protocol" },
      { trait_type: "Ledger", value: "XRP Ledger" },
      { trait_type: "Master Image", value: ipfsUrl(masterImageHash) },
    ],
  };
}