"use client";

import { useEffect, useRef, useState, useCallback } from "react";

const SCREEN_WIDTH = 1920;
const SCREEN_HEIGHT = 1080;
const ARTWORK_WIDTH = 1440;
const ARTWORK_HEIGHT = 960;
const OFFSET_X = (SCREEN_WIDTH - ARTWORK_WIDTH) / 2;
const OFFSET_Y = (SCREEN_HEIGHT - ARTWORK_HEIGHT) / 2;
const GRID_SIZE = 1000;
const CELL_W = ARTWORK_WIDTH / GRID_SIZE;
const CELL_H = ARTWORK_HEIGHT / GRID_SIZE;

type Cell = {
  cell_number: number;
  grid_x: number;
  grid_y: number;
  owner_wallet: string | null;
};

type DisplayMode = "overview" | "wallet";

export default function GalleryPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cells, setCells] = useState<Cell[]>([]);
  const [totalSold, setTotalSold] = useState(0);
  const [mode, setMode] = useState<DisplayMode>("overview");
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletCells, setWalletCells] = useState<Cell[]>([]);
  const [loading, setLoading] = useState(true);
  const animFrameRef = useRef<number>(0);
  const pulseRef = useRef(0);

  // Fetch all owned cells
  const fetchCells = useCallback(async () => {
    try {
      const res = await fetch("/api/gallery/cells");
      const data = await res.json();
      setCells(data.cells ?? []);
      setTotalSold(data.totalSold ?? 0);
    } catch (e) {
      console.error("Failed to fetch cells", e);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch cells for a specific wallet
  const fetchWalletCells = useCallback(async (wallet: string) => {
    try {
      const res = await fetch(`/api/gallery/cells?wallet=${wallet}`);
      const data = await res.json();
      setWalletCells(data.walletCells ?? []);
      setMode("wallet");
    } catch (e) {
      console.error("Failed to fetch wallet cells", e);
    }
  }, []);

  // Poll for new wallet from QR scan
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wallet = params.get("wallet");
    if (wallet) {
      setWalletAddress(wallet);
      fetchWalletCells(wallet);
    }
  }, [fetchWalletCells]);

  // Refresh cells every 30 seconds
  useEffect(() => {
    fetchCells();
    const interval = setInterval(fetchCells, 30000);
    return () => clearInterval(interval);
  }, [fetchCells]);

  // Draw the canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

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

      // Artwork background — gold
      ctx.fillStyle = "#FFD700";
      ctx.fillRect(OFFSET_X, OFFSET_Y, ARTWORK_WIDTH, ARTWORK_HEIGHT);

      // Draw owned cells
      cells.forEach((cell) => {
        const x = OFFSET_X + cell.grid_x * CELL_W;
        const y = OFFSET_Y + cell.grid_y * CELL_H;
        const isWalletCell = walletCells.some(
          (wc) => wc.cell_number === cell.cell_number
        );

        if (isWalletCell) {
          // Wallet owner cells — bright white pulse
          ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
          ctx.fillRect(x, y, CELL_W, CELL_H);

          // Glow effect
          ctx.shadowColor = "rgba(255,255,255,0.8)";
          ctx.shadowBlur = 6;
          ctx.fillRect(x, y, CELL_W, CELL_H);
          ctx.shadowBlur = 0;
        } else {
          // Other owned cells — subtle dark dot
          ctx.fillStyle = "rgba(0,0,0,0.35)";
          ctx.fillRect(x, y, CELL_W, CELL_H);
        }
      });

      // Artwork border
      ctx.strokeStyle = "rgba(0,0,0,0.3)";
      ctx.lineWidth = 1;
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
        `${totalSold.toLocaleString()} / 1,000,000 CLAIMED · ILLIQUA.ART`,
        OFFSET_X + ARTWORK_WIDTH,
        OFFSET_Y + ARTWORK_HEIGHT + 30
      );

      // Wallet mode overlay
      if (mode === "wallet" && walletAddress) {
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.font = "13px monospace";
        ctx.textAlign = "left";
        ctx.fillText(
          `WALLET: ${walletAddress.slice(0, 8)}...${walletAddress.slice(-6)}`,
          OFFSET_X,
          OFFSET_Y - 12
        );
        ctx.textAlign = "right";
        ctx.fillText(
          `${walletCells.length.toLocaleString()} CELLS OWNED`,
          OFFSET_X + ARTWORK_WIDTH,
          OFFSET_Y - 12
        );
      }

      animFrameRef.current = requestAnimationFrame(draw);
    };

    animFrameRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [cells, walletCells, mode, walletAddress, totalSold]);

  return (
    <div className="bg-[#0a0a08] w-screen h-screen flex items-center justify-center overflow-hidden">
      {loading ? (
        <div
          style={{ fontFamily: "'DM Mono', monospace" }}
          className="text-white/30 text-xs tracking-widest uppercase"
        >
          Patina Protocol · Loading
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          width={SCREEN_WIDTH}
          height={SCREEN_HEIGHT}
          className="max-w-full max-h-full"
        />
      )}
    </div>
  );
}