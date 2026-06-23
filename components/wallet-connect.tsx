"use client";

import { useState, useEffect, useCallback, useRef } from "react";

type ConnectStatus = "idle" | "loading" | "pending" | "connected" | "error";

type WalletConnectProps = {
  onConnect?: (walletAddress: string) => void;
  onCancel?: () => void;
  // When true, immediately starts the connect flow without rendering
  // its own button — lets the parent own a single unified button.
  trigger?: boolean;
};

export default function WalletConnect({ onConnect, onCancel, trigger }: WalletConnectProps) {
  const [status, setStatus] = useState<ConnectStatus>("idle");
  const [qrPng, setQrPng] = useState<string | null>(null);
  const [deepLink, setDeepLink] = useState<string | null>(null);
  const [uuid, setUuid] = useState<string | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const startConnect = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      const res = await fetch("/api/xaman/connect");
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to create sign in request");
      }

      setQrPng(data.qrPng);
      setDeepLink(data.deepLink);
      setUuid(data.uuid);
      setStatus("pending");

      pollRef.current = setInterval(async () => {
        try {
          const statusRes = await fetch(`/api/xaman/status/${data.uuid}`);
          const statusData = await statusRes.json();

          if (statusData.resolved) {
            stopPolling();
            if (statusData.signed && statusData.walletAddress) {
              setWalletAddress(statusData.walletAddress);
              setStatus("connected");
              onConnect?.(statusData.walletAddress);
            } else {
              setStatus("error");
              setError("Sign in request was rejected");
            }
          }
        } catch {
          // keep polling, transient network errors are fine
        }
      }, 2000);

    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "Connection failed");
    }
  }, [onConnect, stopPolling]);

  // Auto-start only once when trigger flips from false to true (edge-triggered,
  // not level-triggered). Using a ref to track whether we've already fired
  // so that reset() setting status back to "idle" doesn't re-trigger the flow.
  const hasTriggered = useRef(false);

  useEffect(() => {
    if (trigger && !hasTriggered.current && status === "idle") {
      hasTriggered.current = true;
      startConnect();
    }
    // Reset the fired flag when trigger goes back to false
    if (!trigger) {
      hasTriggered.current = false;
    }
  }, [trigger, status, startConnect]);

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  const reset = () => {
    stopPolling();
    setStatus("idle");
    setQrPng(null);
    setDeepLink(null);
    setUuid(null);
    setError(null);
    onCancel?.();
  };

  return (
    <div style={{ fontFamily: "'DM Mono', monospace" }}>
      {/* Only render own button when not in triggered mode */}
      {status === "idle" && trigger === undefined && (
        <button
          onClick={startConnect}
          className="bg-white/90 text-[#0a0a08] text-[11px] tracking-[0.2em] uppercase px-8 py-3 rounded-[2px] hover:bg-white transition-colors cursor-pointer"
        >
          Connect Wallet
        </button>
      )}

      {status === "loading" && (
        <div className="text-white/40 text-[11px] tracking-[0.15em] uppercase">
          Generating sign request...
        </div>
      )}

      {status === "pending" && qrPng && (
        <div className="flex flex-col items-center gap-4 bg-[#141410] border border-white/10 rounded-[4px] p-6 max-w-[320px]">
          <p className="text-white/50 text-[10px] tracking-[0.15em] uppercase text-center">
            Scan with Xaman
          </p>
          <img
            src={qrPng}
            alt="Xaman sign in QR code"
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

      {status === "connected" && walletAddress && (
        <div className="flex items-center gap-3 bg-[#141410] border border-white/10 rounded-[2px] px-5 py-3">
          <div className="w-2 h-2 rounded-full bg-green-400" />
          <span className="text-white/70 text-[12px] tracking-[0.05em]">
            {walletAddress.slice(0, 8)}...{walletAddress.slice(-6)}
          </span>
          <button
            onClick={reset}
            className="text-white/30 text-[10px] uppercase tracking-[0.1em] hover:text-white/60 transition-colors ml-2"
          >
            Disconnect
          </button>
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-red-400/80 text-[11px] tracking-[0.05em]">
            {error}
          </p>
          <button
            onClick={startConnect}
            className="text-white/50 text-[10px] uppercase tracking-[0.15em] underline hover:text-white/80 transition-colors"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}