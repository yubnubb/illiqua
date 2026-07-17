import { Client } from "xrpl";

async function checkTx() {
  const client = new Client("wss://s.altnet.rippletest.net:51233", { connectionTimeout: 10000 });
  await client.connect();

  try {
    const result = await client.request({
      command: "tx",
      transaction: "E759DB0CFE05F76772786E6043C276E2BF03D8E068EB9C94B80AFD59B35283FA"
    });

    const tx = result.result as any;
    console.log("TransactionType:", tx.TransactionType);
    console.log("URI (hex):", tx.URI);

    if (tx.URI) {
      const decoded = Buffer.from(tx.URI, "hex").toString("utf8");
      console.log("URI (decoded):", decoded);
    }

    // Extract NFT token ID from metadata
    const nodes = tx.meta?.AffectedNodes ?? [];
    for (const node of nodes) {
      const created = node.CreatedNode;
      const modified = node.ModifiedNode;

      if (created?.LedgerEntryType === "NFTokenPage") {
        const tokens = created.NewFields?.NFTokens ?? [];
        for (const t of tokens) {
          console.log("Created NFTokenID:", t.NFToken?.NFTokenID);
        }
      }

      if (modified?.LedgerEntryType === "NFTokenPage") {
        const finalTokens = modified.FinalFields?.NFTokens ?? [];
        const prevTokens = modified.PreviousFields?.NFTokens ?? [];
        const newToken = finalTokens.find((ft: any) =>
          !prevTokens.some((pt: any) => pt.NFToken?.NFTokenID === ft.NFToken?.NFTokenID)
        );
        if (newToken) {
          console.log("Modified NFTokenID:", newToken.NFToken?.NFTokenID);
        }
      }
    }
  } finally {
    await client.disconnect();
  }
}

checkTx().catch(console.error);
