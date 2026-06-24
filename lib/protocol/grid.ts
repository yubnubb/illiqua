// Patina Protocol — Grid Calculator
// Computes optimal grid dimensions for any rectangular artwork,
// given target token count and artwork physical dimensions.

export type GridConfig = {
  cols: number;
  rows: number;
  totalCells: number;
  cellWidthRatio: number;   // cell width as fraction of artwork width
  cellHeightRatio: number;  // cell height as fraction of artwork height
  aspectRatio: number;      // artwork aspect ratio (width/height)
  gridRatio: number;        // actual grid ratio (cols/rows)
  orientation: "landscape" | "portrait" | "square";
};

// Find the col×row combination that:
// 1. Multiplies to exactly targetTokens
// 2. Best preserves the artwork's aspect ratio
// 3. Keeps cells as square as possible
export function calculateGrid(
  widthInches: number,
  heightInches: number,
  targetTokens: number
): GridConfig {
  const aspectRatio = widthInches / heightInches;

  // Find all factor pairs of targetTokens
  const pairs = getFactorPairs(targetTokens);

  // Score each pair by how close cols/rows ratio is to the artwork aspect ratio
  let bestPair = pairs[0];
  let bestScore = Infinity;

  for (const [a, b] of pairs) {
    // Try both orientations of the pair
    const candidates: [number, number][] = [
      [a, b],
      [b, a],
    ];

    for (const [cols, rows] of candidates) {
      const ratio = cols / rows;
      const score = Math.abs(ratio - aspectRatio);
      if (score < bestScore) {
        bestScore = score;
        bestPair = [cols, rows];
      }
    }
  }

  const [cols, rows] = bestPair;

  return {
    cols,
    rows,
    totalCells: cols * rows,
    cellWidthRatio: 1 / cols,
    cellHeightRatio: 1 / rows,
    aspectRatio,
    gridRatio: cols / rows,
    orientation:
      widthInches > heightInches
        ? "landscape"
        : widthInches < heightInches
        ? "portrait"
        : "square",
  };
}

// Convert cell number to grid coordinates
export function cellNumberToCoords(
  cellNumber: number,
  cols: number
): { gridX: number; gridY: number } {
  return {
    gridX: (cellNumber - 1) % cols,
    gridY: Math.floor((cellNumber - 1) / cols),
  };
}

// Convert grid coordinates back to cell number
export function coordsToCellNumber(
  gridX: number,
  gridY: number,
  cols: number
): number {
  return gridY * cols + gridX + 1;
}

// Get canvas pixel dimensions for the artwork swatch in the gallery display
// Fits the artwork into the available canvas space while preserving aspect ratio
export function getCanvasDimensions(
  artworkWidthInches: number,
  artworkHeightInches: number,
  screenWidth: number = 1920,
  screenHeight: number = 1080,
  padding: number = 240  // sidebar width on each side
): {
  artworkWidth: number;
  artworkHeight: number;
  offsetX: number;
  offsetY: number;
} {
  const availableWidth = screenWidth - padding * 2;
  const availableHeight = screenHeight - 120; // top/bottom margin
  const artworkRatio = artworkWidthInches / artworkHeightInches;

  let artworkWidth: number;
  let artworkHeight: number;

  // Fit artwork into available space maintaining aspect ratio
  if (availableWidth / availableHeight > artworkRatio) {
    // Height constrained
    artworkHeight = availableHeight;
    artworkWidth = artworkHeight * artworkRatio;
  } else {
    // Width constrained
    artworkWidth = availableWidth;
    artworkHeight = artworkWidth / artworkRatio;
  }

  return {
    artworkWidth: Math.round(artworkWidth),
    artworkHeight: Math.round(artworkHeight),
    offsetX: Math.round((screenWidth - artworkWidth) / 2),
    offsetY: Math.round((screenHeight - artworkHeight) / 2),
  };
}

// Get all factor pairs of n (e.g. 100000 → [[1,100000],[2,50000],...,[400,250]])
function getFactorPairs(n: number): [number, number][] {
  const pairs: [number, number][] = [];
  for (let i = 1; i <= Math.sqrt(n); i++) {
    if (n % i === 0) {
      pairs.push([i, n / i]);
    }
  }
  return pairs;
}

// Validate that a cell number is within bounds for a given artwork
export function isValidCellNumber(
  cellNumber: number,
  totalCells: number
): boolean {
  return Number.isInteger(cellNumber) && cellNumber >= 1 && cellNumber <= totalCells;
}

// Quick test — verifies Ominous Ripples config
// calculateGrid(36, 24, 100000) should return cols=400, rows=250