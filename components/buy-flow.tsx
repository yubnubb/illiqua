"use client";

import { useState, useCallback, useRef, useEffect } from "react";

type Mode = "next" | "random" | "pick";
type Step = "select" | "paying" | "minting" | "done" | "error";

type BuyFlowProps = {
  walletAddress: string;
};

export default function BuyFlow({ walletAddress }: BuyFlowProps) {
  const [mode, setMode] = useState<Mode>("next");
  const [cellInput, setCellInput] = useState("");
  const [step, setStep] = useState<Step>("select");
  const [qrPng, setQrPng] = useState<string | null>(null);
  const [deepLink, setDeepLink] = useState<string | null>(null);
  const [result, setResult] = useState<{ cellNumber: number; tokenId: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => () => stopPolling(), [stopPolling]);

  const startBuy = useCallback(async () => {
    setError(null);

    if (mode === "pick" && !cellInput) {
      setError("Enter a cell number between 1 and 1,000,000");
      return;
    }

    setStep("paying");

    try {
      const res = await fetch("/api/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress,
          mode,
          ...(mode === "pick" && { cellNumber: parseInt(cellInput, 10) }),
        }),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to start purchase");

      setQrPng(data.qrPng);
      setDeepLink(data.deepLink);

      const query = new URLSearchParams({
        wallet: walletAddress,
        mode,
        ...(mode === "pick" && { cellNumber: cellInput }),
      });

      pollRef.current = setInterval(async () => {
        try {
          const statusRes = await fetch(`/api/buy/status/${data.uuid}?${query.toString()}`);
          const statusData = await statusRes.json();

          if (statusData.rejected) {
            stopPolling();
            setStep("error");
            setError("Payment was rejected in Xaman");
            return;
          }

          if (statusData.paid && !statusData.minted) {
            setStep("minting");
          }

          if (statusData.minted) {
            stopPolling();
            setResult({
              cellNumber: statusData.cell.cellNumber,
              tokenId: statusData.nft.tokenId,
            });
            setStep("done");
          }

          if (statusData.mintError) {
            stopPolling();
            setStep("error");
            setError(statusData.mintError);
          }
        } catch {
          // transient errors are fine, keep polling
        }
      }, 2000);

    } catch (e) {
      setStep("error");
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  }, [mode, cellInput, walletAddress, stopPolling]);

  const reset = () => {
    stopPolling();
    setStep("select");
    setQrPng(null);
    setDeepLink(null);
    setResult(null);
    setError(null);
  };

  const monoStyle = { fontFamily: "'DM Mono', monospace" };

  return (
    <div style={monoStyle} className="w-full max-w-[380px]">

      {step === "select" && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-3 gap-2">
            {([
              { id: "next" as Mode, label: "Next" },
              { id: "random" as Mode, label: "Random" },
              { id: "pick" as Mode, label: "Pick" },
            ]).map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`text-[10px] tracking-[0.15em] uppercase py-3 rounded-[2px] border transition-colors cursor-pointer ${
                  mode === m.id
                    ? "bg-white/90 text-[#0a0a08] border-white/90"
                    : "border-white/15 text-white/40 hover:border-white/35 hover:text-white/70"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {mode === "pick" && (
            <input
              type="number"
              min={1}
              max={1000000}
              value={cellInput}
              onChange={(e) => setCellInput(e.target.value)}
              placeholder="Cell number (1 – 1,000,000)"
              className="bg-transparent border border-white/15 rounded-[2px] px-4 py-3 text-[12px] text-white/80 placeholder-white/25 outline-none focus:border-white/40 transition-colors"
            />
          )}

          {error && (
            <p className="text-red-400/80 text-[11px]">{error}</p>
          )}

          <button
            onClick={startBuy}
            className="bg-white/90 text-[#0a0a08] text-[11px] tracking-[0.2em] uppercase py-3 rounded-[2px] hover:bg-white transition-colors cursor-pointer"
          >
            Buy for 1 XRP
          </button>
        </div>
      )}

      {step === "paying" && qrPng && (
        <div className="flex flex-col items-center gap-4 bg-[#141410] border border-white/10 rounded-[4px] p-6">
          <p className="text-white/50 text-[10px] tracking-[0.15em] uppercase text-center">
            Approve payment of 1 XRP in Xaman
          </p>
          <img
            src={qrPng}
            alt="Xaman payment QR code"
            className="w-[200px] h-[200px] bg-white rounded-[2px]"
          />
          <a
            href={deepLink ?? "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="text-white/40 text-[10px] tracking-[0.1em] uppercase underline hover:text-white/70 transition-colors"
          >
            Open in Xaman app
          </a>
          <button
            onClick={reset}
            className="text-white/25 text-[10px] tracking-[0.1em] uppercase hover:text-white/50 transition-colors"
          >
            Cancel
          </button>
        </div>
      )}

      {step === "minting" && (
        <div className="flex flex-col items-center gap-3 bg-[#141410] border border-white/10 rounded-[4px] p-8">
          <div className="w-5 h-5 border-2 border-white/20 border-t-white/70 rounded-full animate-spin" />
          <p className="text-white/50 text-[11px] tracking-[0.15em] uppercase text-center">
            Payment confirmed. Minting your certificate...
          </p>
        </div>
      )}

      {step === "done" && result && (
        <div className="flex flex-col items-center gap-3 bg-[#141410] border border-white/10 rounded-[4px] p-8 text-center">
          <p className="text-white/80 text-[15px] tracking-[0.05em]">
            Cell #{result.cellNumber.toString().padStart(7, "0")}
          </p>
          <p className="text-white/35 text-[10px] tracking-[0.1em] uppercase">
            Minted successfully
          </p>
          <p className="text-white/20 text-[9px] break-all mt-2">
            {result.tokenId}
          </p>
          <button
            onClick={reset}
            className="mt-3 text-white/40 text-[10px] uppercase tracking-[0.15em] underline hover:text-white/70 transition-colors"
          >
            Buy another
          </button>
        </div>
      )}

      {step === "error" && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-red-400/80 text-[11px] text-center">{error}</p>
          <button
            onClick={reset}
            className="text-white/50 text-[10px] uppercase tracking-[0.15em] underline hover:text-white/80 transition-colors"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}