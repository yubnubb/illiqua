"use client";

import { useEffect, useRef, useState, useCallback } from "react";

const SCREEN_WIDTH = 1920;
const SCREEN_HEIGHT = 1080;
const ARTWORK_WIDTH = 1440;
const ARTWORK_HEIGHT = 948;
const OFFSET_X = (SCREEN_WIDTH - ARTWORK_WIDTH) / 2;
const OFFSET_Y = Math.round((SCREEN_HEIGHT - ARTWORK_HEIGHT) / 2);

type Cell = {
  cell_number: number;
  grid_x: number;
  grid_y: number;
  owner_wallet: string | null;
};

type DisplayMode = "overview" | "wallet";

export default function GalleryPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const artworkImgRef = useRef<HTMLImageElement | null>(null);
  const [cells, setCells] = useState<Cell[]>([]);
  const [totalSold, setTotalSold] = useState(0);
  const [totalSupply, setTotalSupply] = useState(100000);
  const [gridCols, setGridCols] = useState(400);
  const [gridRows, setGridRows] = useState(250);
  const [artworkUrl, setArtworkUrl] = useState<string | null>(null);
  const [artworkLoaded, setArtworkLoaded] = useState(false);
  const [mode, setMode] = useState<DisplayMode>("overview");
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletCells, setWalletCells] = useState<Cell[]>([]);
  const [loading, setLoading] = useState(true);
  const [peeking, setPeeking] = useState(false);
  const peekingRef = useRef(false);
  const animFrameRef = useRef<number>(0);
  const pulseRef = useRef(0);
  const mousePosRef = useRef<{ x: number; y: number } | null>(null);

  // Fetch all owned cells + artwork info
  const fetchCells = useCallback(async (wallet?: string) => {
    try {
      const url = wallet
        ? `/api/gallery/cells?wallet=${wallet}`
        : "/api/gallery/cells";
      const res = await fetch(url);
      const data = await res.json();

      setCells(data.cells ?? []);
      setTotalSold(data.totalSold ?? 0);
      setTotalSupply(data.totalSupply ?? 100000);
      setGridCols(data.gridCols ?? 400);
      setGridRows(data.gridRows ?? 250);

      if (wallet) {
        setWalletCells(data.walletCells ?? []);
      }

      if (data.artworkUrl && data.artworkUrl !== artworkUrl) {
        setArtworkUrl(data.artworkUrl);
      }
    } catch (e) {
      console.error("Failed to fetch gallery cells", e);
    } finally {
      setLoading(false);
    }
  }, [artworkUrl]);

  // Detect wallet from QR scan URL param: /gallery?wallet=rXXXX
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wallet = params.get("wallet");
    if (wallet) {
      setWalletAddress(wallet);
      setMode("wallet");
      fetchCells(wallet);
    } else {
      fetchCells();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refresh every 30 seconds so the wall display stays live as cells sell
  useEffect(() => {
    const interval = setInterval(() => {
      fetchCells(walletAddress ?? undefined);
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchCells, walletAddress]);

  // Load the artwork image once we have its URL
  useEffect(() => {
    if (!artworkUrl) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      artworkImgRef.current = img;
      setArtworkLoaded(true);
    };
    img.onerror = () => {
      console.error("Failed to load artwork image for gallery reveal");
    };
    img.src = artworkUrl;
  }, [artworkUrl]);

  // Draw loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cellW = ARTWORK_WIDTH / gridCols;
    const cellH = ARTWORK_HEIGHT / gridRows;

    const draw = () => {
      pulseRef.current += 0.05;
      const pulse = Math.sin(pulseRef.current) * 0.4 + 0.6;

      // Background — dark gallery wall
      ctx.fillStyle = "#0a0a08";
      ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

      // Sidebar labels
      ctx.save();
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.font = "11px monospace";
      ctx.textAlign = "center";
      ctx.translate(OFFSET_X / 2, SCREEN_HEIGHT / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("ILLIQUA · PATINA PROTOCOL · XRP LEDGER", 0, 0);
      ctx.restore();

      ctx.save();
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.font = "11px monospace";
      ctx.textAlign = "center";
      ctx.translate(SCREEN_WIDTH - OFFSET_X / 2, SCREEN_HEIGHT / 2);
      ctx.rotate(Math.PI / 2);
      ctx.fillText("ILLIQUA · PATINA PROTOCOL · XRP LEDGER", 0, 0);
      ctx.restore();

      // ── The reveal mechanic ────────────────────────────────────────────
      // 1. Draw the real artwork as the base layer (always present)
      // 2. Draw a solid gold mask completely covering it
      // 3. Punch holes in the gold mask for every sold cell, using
      //    destination-out compositing — this reveals the artwork
      //    underneath only where cells have been claimed.
      if (artworkLoaded && artworkImgRef.current) {
        // ── Layer 1: Draw artwork as base ──────────────────────────────
        ctx.filter = "blur(12px)";
        ctx.drawImage(
          artworkImgRef.current,
          OFFSET_X,
          OFFSET_Y,
          ARTWORK_WIDTH,
          ARTWORK_HEIGHT
        );
        ctx.filter = "none";

        if (!peekingRef.current) {
          // ── Layer 2: Gold mask on offscreen canvas ──────────────────────
          // Build the mask separately so destination-out only punches through
          // the gold layer, never through the artwork beneath it.
          const offscreen = document.createElement("canvas");
          offscreen.width = SCREEN_WIDTH;
          offscreen.height = SCREEN_HEIGHT;
          const offCtx = offscreen.getContext("2d")!;

          // Fill gold mask
          offCtx.fillStyle = "#FFD700";
          offCtx.fillRect(OFFSET_X, OFFSET_Y, ARTWORK_WIDTH, ARTWORK_HEIGHT);

          // Punch holes for sold cells — only affects the offscreen gold layer
          offCtx.globalCompositeOperation = "destination-out";
          cells.forEach((cell) => {
            const x = OFFSET_X + cell.grid_x * cellW;
            const y = OFFSET_Y + cell.grid_y * cellH;
            offCtx.fillStyle = "rgba(0,0,0,1)";
            offCtx.fillRect(x - 0.5, y - 0.5, cellW + 1, cellH + 1);
          });
          offCtx.globalCompositeOperation = "source-over";

          // ── Layer 3: Grey mesh grid on offscreen canvas ─────────────────
          offCtx.strokeStyle = "rgba(0,0,0,0.18)";
          offCtx.lineWidth = 0.5;
          for (let col = 0; col <= gridCols; col++) {
            const x = OFFSET_X + col * cellW;
            offCtx.beginPath();
            offCtx.moveTo(x, OFFSET_Y);
            offCtx.lineTo(x, OFFSET_Y + ARTWORK_HEIGHT);
            offCtx.stroke();
          }
          for (let row = 0; row <= gridRows; row++) {
            const y = OFFSET_Y + row * cellH;
            offCtx.beginPath();
            offCtx.moveTo(OFFSET_X, y);
            offCtx.lineTo(OFFSET_X + ARTWORK_WIDTH, y);
            offCtx.stroke();
          }

          // Composite the gold mask + mesh onto the main canvas
          ctx.drawImage(offscreen, 0, 0);
        }

      } else {
        // Artwork not loaded yet — show flat gold so the screen isn't blank
        ctx.fillStyle = "#FFD700";
        ctx.fillRect(OFFSET_X, OFFSET_Y, ARTWORK_WIDTH, ARTWORK_HEIGHT);
      }

      // Highlight the connected wallet's cells with a brighter pulse glow
      // on top of the reveal, so they stand out from other owners' cells.
      if (mode === "wallet") {
        walletCells.forEach((cell) => {
          const x = OFFSET_X + cell.grid_x * cellW;
          const y = OFFSET_Y + cell.grid_y * cellH;

          ctx.save();
          ctx.shadowColor = "rgba(255,255,255,0.9)";
          ctx.shadowBlur = 10;
          ctx.strokeStyle = `rgba(255,255,255,${pulse})`;
          ctx.lineWidth = 2.5;
          ctx.strokeRect(x, y, cellW, cellH);
          ctx.restore();
        });
      }

      // Artwork border
      ctx.strokeStyle = "rgba(255,215,0,0.5)";
      ctx.lineWidth = 2;
      ctx.strokeRect(OFFSET_X, OFFSET_Y, ARTWORK_WIDTH, ARTWORK_HEIGHT);

      // Bottom info bar
      ctx.fillStyle = "rgba(255,255,255,0.2)";
      ctx.font = "11px monospace";
      ctx.textAlign = "left";
      ctx.fillText(
        "OMINOUS RIPPLES · SHEPARD FAIREY · ED. 1/500 · SIGNED ORIGINAL",
        OFFSET_X,
        OFFSET_Y + ARTWORK_HEIGHT + 30
      );

      ctx.textAlign = "right";
      ctx.fillText(
        `${totalSold.toLocaleString()} / ${totalSupply.toLocaleString()} CLAIMED · ILLIQUA.ART`,
        OFFSET_X + ARTWORK_WIDTH,
        OFFSET_Y + ARTWORK_HEIGHT + 30
      );

      // Wallet mode header
      if (mode === "wallet" && walletAddress) {
        ctx.fillStyle = "rgba(255,215,0,0.7)";
        ctx.font = "13px monospace";
        ctx.textAlign = "left";
        ctx.fillText(
          `WALLET: ${walletAddress.slice(0, 8)}...${walletAddress.slice(-6)}`,
          OFFSET_X,
          OFFSET_Y - 12
        );
        ctx.textAlign = "right";
        ctx.fillText(
          `${walletCells.length.toLocaleString()} CELL${walletCells.length === 1 ? "" : "S"} OWNED`,
          OFFSET_X + ARTWORK_WIDTH,
          OFFSET_Y - 12
        );
      }

      if (mousePosRef.current && artworkLoaded) {
        const mx = mousePosRef.current.x;
        const my = mousePosRef.current.y;

        // Check if mouse is within the artwork bounds
        if (
          mx >= OFFSET_X &&
          mx <= OFFSET_X + ARTWORK_WIDTH &&
          my >= OFFSET_Y &&
          my <= OFFSET_Y + ARTWORK_HEIGHT
        ) {
          // Calculate which cell the mouse is over
          const hoveredGridX = Math.floor((mx - OFFSET_X) / cellW);
          const hoveredGridY = Math.floor((my - OFFSET_Y) / cellH);
          const hoveredCellNumber = hoveredGridY * gridCols + hoveredGridX + 1;

          // Clamp to valid range
          if (
            hoveredGridX >= 0 && hoveredGridX < gridCols &&
            hoveredGridY >= 0 && hoveredGridY < gridRows &&
            hoveredCellNumber >= 1 && hoveredCellNumber <= totalSupply
          ) {
            const cellX = OFFSET_X + hoveredGridX * cellW;
            const cellY = OFFSET_Y + hoveredGridY * cellH;

            // Draw gold highlight rectangle around the hovered cell
            ctx.save();
            ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
            ctx.lineWidth = 2.5;
            ctx.strokeRect(cellX, cellY, cellW, cellH);
            ctx.restore();

            // Draw tooltip showing cell number
            const label = `Cell #${hoveredCellNumber.toString().padStart(4, "0")}`;
            const padding = 8;
            const fontSize = 18;
            ctx.font = `${fontSize}px monospace`;
            const textWidth = ctx.measureText(label).width;
            const tooltipW = textWidth + padding * 2;
            const tooltipH = fontSize + padding * 2;

            // Position tooltip near cursor, keep within canvas bounds
            let tooltipX = mx + 12;
            let tooltipY = my - tooltipH - 6;
            if (tooltipX + tooltipW > SCREEN_WIDTH - 10) tooltipX = mx - tooltipW - 12;
            if (tooltipY < 10) tooltipY = my + 12;

            // Tooltip background
            ctx.save();
            ctx.fillStyle = "rgba(10, 10, 8, 0.92)";
            ctx.fillRect(tooltipX, tooltipY, tooltipW, tooltipH);
            ctx.strokeStyle = "#FFD700";
            ctx.lineWidth = 1;
            ctx.strokeRect(tooltipX, tooltipY, tooltipW, tooltipH);

            // Tooltip text
            ctx.fillStyle = "#FFD700";
            ctx.font = `${fontSize}px monospace`;
            ctx.textAlign = "left";
            ctx.fillText(label, tooltipX + padding, tooltipY + padding + fontSize - 2);
            ctx.restore();
          }
        }
      }

      animFrameRef.current = requestAnimationFrame(draw);
    };

    animFrameRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [cells, walletCells, mode, walletAddress, totalSold, totalSupply, gridCols, gridRows, artworkLoaded, peeking]);

  return (
    <div className="relative bg-[#0a0a08] w-screen h-screen flex items-center justify-center overflow-hidden">
      <a
        href="/offerings"
        style={{ fontFamily: "'DM Mono', monospace" }}
        className="fixed top-6 left-6 z-50 border border-[#FFD700]/40 text-[#FFD700]/70 text-[10px] tracking-[0.2em] uppercase px-5 py-3 rounded-[2px] hover:border-[#FFD700]/80 hover:text-[#FFD700] transition-colors cursor-pointer backdrop-blur-sm bg-black/30"
      >
        ← Offerings
      </a>

      {loading ? (
        <div
          style={{ fontFamily: "'DM Mono', monospace" }}
          className="text-white/30 text-xs tracking-widest uppercase"
        >
          Patina Protocol · Loading
        </div>
      ) : (
        <>
          <canvas
            ref={canvasRef}
            width={SCREEN_WIDTH}
            height={SCREEN_HEIGHT}
            className="max-w-full max-h-full"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const scaleX = SCREEN_WIDTH / rect.width;
              const scaleY = SCREEN_HEIGHT / rect.height;
              mousePosRef.current = {
                x: (e.clientX - rect.left) * scaleX,
                y: (e.clientY - rect.top) * scaleY,
              };
            }}
            onMouseLeave={() => {
              mousePosRef.current = null;
            }}
          />

          <div className="fixed left-4 top-1/2 -translate-y-1/2 z-50 flex flex-col items-center gap-2">
            <button
              onMouseDown={() => { peekingRef.current = true; setPeeking(true); }}
              onMouseUp={() => { peekingRef.current = false; setPeeking(false); }}
              onMouseLeave={() => { peekingRef.current = false; setPeeking(false); }}
              onTouchStart={() => { peekingRef.current = true; setPeeking(true); }}
              onTouchEnd={() => { peekingRef.current = false; setPeeking(false); }}
              style={{ fontFamily: "'DM Mono', monospace" }}
              className={
                peeking
                  ? "border border-[#FFD700] text-[#FFD700] text-[10px] tracking-[0.15em] uppercase px-6 py-2.5 rounded-[2px] select-none"
                  : "border border-[#FFD700]/40 text-[#FFD700]/70 text-[10px] tracking-[0.15em] uppercase px-6 py-2.5 rounded-[2px] hover:border-[#FFD700]/70 hover:text-[#FFD700] transition-colors cursor-pointer select-none"
              }
            >
              {peeking ? "Revealing..." : "Hold to Reveal"}
            </button>

            {peeking && (
              <p
                style={{ fontFamily: "'DM Mono', monospace" }}
                className="text-[9px] text-white/20 tracking-[0.1em] uppercase"
              >
                Release to restore mask
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}