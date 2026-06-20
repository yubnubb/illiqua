// Generates a unique certificate SVG for each minted cell

const WIDTH = 1080;
const HEIGHT = 1540;

export function buildCertificateSvg(
  cellNumber: number,
  gridX: number,
  gridY: number,
  totalSupply: number = 1000000,
  gridSize: number = 1000
): string {
  const paddedNumber = cellNumber.toString().padStart(7, "0");
  const ownershipPercent = (100 / totalSupply).toFixed(4);
  const issuedDate = new Date().toISOString().split("T")[0];

  // Position the highlighted dot within the gold swatch (290-790 range, 5x5 mini grid sample)
  const swatchX = 290 + (gridX % 5) * 100 + 50;
  const swatchY = 450 + (gridY % 5) * 100 + 50;

  return `<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="#0a0a08"/>
  <rect x="40" y="40" width="1000" height="1460" fill="none" stroke="#FFD700" stroke-opacity="0.5" stroke-width="2"/>
  <rect x="56" y="56" width="968" height="1428" fill="none" stroke="#FFD700" stroke-opacity="0.2" stroke-width="1"/>

  <text x="540" y="160" font-family="monospace" font-size="22" letter-spacing="8" fill="#FFD700" fill-opacity="0.85" text-anchor="middle">ILLIQUA</text>
  <text x="540" y="195" font-family="monospace" font-size="13" letter-spacing="4" fill="#ffffff" fill-opacity="0.35" text-anchor="middle">PATINA PROTOCOL &#183; XRP LEDGER</text>

  <line x1="440" y1="240" x2="640" y2="240" stroke="#ffffff" stroke-opacity="0.15"/>

  <text x="540" y="330" font-family="Georgia, serif" font-style="italic" font-size="54" fill="#f5f0e8" text-anchor="middle">Ominous Ripples</text>
  <text x="540" y="375" font-family="monospace" font-size="16" letter-spacing="2" fill="#ffffff" fill-opacity="0.4" text-anchor="middle">SHEPARD FAIREY &#183; EDITION 1 OF 500 &#183; SIGNED ORIGINAL</text>

  <rect x="290" y="450" width="500" height="500" fill="#FFD700"/>
  <g stroke="#000000" stroke-opacity="0.08" stroke-width="1">
    <line x1="290" y1="550" x2="790" y2="550"/>
    <line x1="290" y1="650" x2="790" y2="650"/>
    <line x1="290" y1="750" x2="790" y2="750"/>
    <line x1="290" y1="850" x2="790" y2="850"/>
    <line x1="390" y1="450" x2="390" y2="950"/>
    <line x1="490" y1="450" x2="490" y2="950"/>
    <line x1="590" y1="450" x2="590" y2="950"/>
    <line x1="690" y1="450" x2="690" y2="950"/>
  </g>
  <rect x="${swatchX - 4}" y="${swatchY - 4}" width="8" height="8" fill="#ffffff"/>
  <circle cx="${swatchX}" cy="${swatchY}" r="22" fill="none" stroke="#ffffff" stroke-width="2"/>

  <text x="540" y="1015" font-family="monospace" font-size="15" letter-spacing="3" fill="#ffffff" fill-opacity="0.5" text-anchor="middle">CERTIFICATE OF FRACTIONAL OWNERSHIP</text>

  <text x="540" y="1090" font-family="monospace" font-size="44" font-weight="bold" fill="#ffffff" fill-opacity="0.92" text-anchor="middle">CELL #${paddedNumber}</text>
  <text x="540" y="1125" font-family="monospace" font-size="14" letter-spacing="2" fill="#FFD700" fill-opacity="0.6" text-anchor="middle">GRID POSITION ${gridX}, ${gridY} OF ${gridSize} &#215; ${gridSize}</text>

  <line x1="190" y1="1180" x2="890" y2="1180" stroke="#ffffff" stroke-opacity="0.1"/>

  <text x="190" y="1240" font-family="monospace" font-size="12" letter-spacing="1.5" fill="#ffffff" fill-opacity="0.3">OWNERSHIP</text>
  <text x="890" y="1240" font-family="monospace" font-size="14" fill="#ffffff" fill-opacity="0.65" text-anchor="end">${ownershipPercent}%</text>

  <text x="190" y="1280" font-family="monospace" font-size="12" letter-spacing="1.5" fill="#ffffff" fill-opacity="0.3">TOTAL SUPPLY</text>
  <text x="890" y="1280" font-family="monospace" font-size="14" fill="#ffffff" fill-opacity="0.65" text-anchor="end">${totalSupply.toLocaleString()}</text>

  <text x="190" y="1320" font-family="monospace" font-size="12" letter-spacing="1.5" fill="#ffffff" fill-opacity="0.3">ISSUED</text>
  <text x="890" y="1320" font-family="monospace" font-size="14" fill="#ffffff" fill-opacity="0.65" text-anchor="end">${issuedDate}</text>

  <text x="540" y="1420" font-family="monospace" font-size="11" letter-spacing="1.5" fill="#ffffff" fill-opacity="0.2" text-anchor="middle">ILLIQUA.ART</text>
  <text x="540" y="1445" font-family="monospace" font-size="10" fill="#ffffff" fill-opacity="0.15" text-anchor="middle">NFT TOKEN ID VERIFIED ON XRP LEDGER</text>
</svg>`;
}