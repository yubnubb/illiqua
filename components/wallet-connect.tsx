"use client";

import { useState, useEffect, useCallback, useRef } from "react";

type ConnectStatus = "idle" | "loading" | "pending" | "connected" | "error";

type WalletConnectProps = {
  onConnect?: (walletAddress: string) => void;
  onCancel?: () => void;
  trigger?: boolean;
  fullScreen?: boolean;
};

// Open a Xaman websocket and resolve when the payload is signed or rejected.
// Returns a cleanup function that closes the socket.
function listenToXamanSocket(
  websocketUrl: string,
  onResolved: (signed: boolean, walletAddress: string | null) => void
): () => void {
  const ws = new WebSocket(websocketUrl);

  ws.onmessage = (event) => {
  try {
    const msg = JSON.parse(event.data);
    console.log("[Xaman WS]", msg);
    if (typeof msg.signed === "boolean" && msg.payload_uuidv4) {
      onResolved(msg.signed, msg.payload_uuidv4);
      ws.close();
    }
  } catch {
    // keepalive frames — ignore
  }
};

  ws.onerror = (e) => { console.log("[Xaman WS error]", e); ws.close(); };

  return () => {
    if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
      ws.close();
    }
  };
}

export default function WalletConnect({ onConnect, onCancel, trigger, fullScreen }: WalletConnectProps) {
  const [status, setStatus] = useState<ConnectStatus>("idle");
  const [qrPng, setQrPng] = useState<string | null>(null);
  const [deepLink, setDeepLink] = useState<string | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cleanupWsRef = useRef<(() => void) | null>(null);

  const closeSocket = useCallback(() => {
    if (cleanupWsRef.current) {
      cleanupWsRef.current();
      cleanupWsRef.current = null;
    }
  }, []);

  // Close socket on unmount
  useEffect(() => () => closeSocket(), [closeSocket]);

  const startConnect = useCallback(async () => {
    setStatus("loading");
    setError(null);
    closeSocket();

    try {
      const res = await fetch("/api/xaman/connect");
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to create sign in request");
      }

      setQrPng(data.qrPng);
      setDeepLink(data.deepLink);
      setStatus("pending");

      // Open websocket — Xaman pushes result instantly when user acts
      cleanupWsRef.current = listenToXamanSocket(
  data.websocketUrl,
  async (signed, uuid) => {
    if (signed && uuid) {
      // Fetch wallet address from status API
      const statusRes = await fetch(`/api/xaman/status/${uuid}`);
      const statusData = await statusRes.json();
      const address = statusData.walletAddress;
        if (address) {
          setWalletAddress(address);
          setStatus("connected");
          onConnect?.(address);
        } else {
          setStatus("error");
          setError("Could not retrieve wallet address");
        }
      } else {
        setStatus("error");
        setError("Sign in request was rejected");
      }
    }
  );

    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "Connection failed");
    }
  }, [onConnect, closeSocket]);

  const hasTriggered = useRef(false);

  useEffect(() => {
    if (trigger && !hasTriggered.current && status === "idle") {
      hasTriggered.current = true;
      startConnect();
    }
    if (!trigger) {
      hasTriggered.current = false;
    }
  }, [trigger, status, startConnect]);

  const reset = () => {
    closeSocket();
    setStatus("idle");
    setQrPng(null);
    setDeepLink(null);
    setError(null);
    onCancel?.();
  };

  if (status === "pending" && qrPng && fullScreen) {
    return (
      <div className="flex flex-col items-center justify-center w-full h-full gap-6 mx-auto px-4">
        <h2 style={{ fontFamily: "'Cormorant Garamond', serif" }} className="text-[32px] italic text-white/90 text-center">
          Scan to connect your wallet
        </h2>
        <p style={{ fontFamily: "'DM Mono', monospace" }} className="text-[11px] text-white/35 tracking-[0.1em] text-center max-w-[300px]">
          Open Xaman on your phone and scan this code to connect
        </p>
        <a
          href={deepLink ?? "#"}
          target="_blank"
          rel="noopener noreferrer"
          style={{ fontFamily: "'DM Mono', monospace" }}
          className="w-full max-w-[320px] bg-[#FFD700] text-[#0a0a08] text-[11px] tracking-[0.2em] uppercase px-4 md:px-8 py-5 rounded-[2px] hover:bg-[#FFD700]/90 transition-colors cursor-pointer text-center block font-medium"
        >
          Mobile Users — Tap To Open Xaman
        </a>
        <img
          src={qrPng}
          alt="Xaman sign in QR code"
          className="w-[240px] h-[240px] min-w-[240px] min-h-[240px] bg-white rounded-[2px] flex-shrink-0"
        />
        <button
          onClick={reset}
          style={{ fontFamily: "'DM Mono', monospace" }}
          className="text-white/25 text-[10px] tracking-[0.1em] uppercase hover:text-white/50 transition-colors mt-2"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'DM Mono', monospace" }}>
      {status === "idle" && trigger === undefined && (
        <>
          <button
            onClick={startConnect}
            className="bg-white/90 text-[#0a0a08] text-[11px] tracking-[0.2em] uppercase px-8 py-3 rounded-[2px] hover:bg-white transition-colors cursor-pointer"
          >
            Connect Wallet
          </button>
          <p className="mt-3 text-white/25 text-[10px] tracking-[0.05em]">
            A Xaman wallet is required to continue.{" "}
            <a
              href="/getting-started"
              className="text-white/45 underline hover:text-white/70 transition-colors"
            >
              New to digital assets? Get one here
            </a>
          </p>
        </>
      )}

      {status === "loading" && (
        <div className="text-white/40 text-[11px] tracking-[0.15em] uppercase">
          Generating sign request...
        </div>
      )}

      {status === "pending" && qrPng && (
        <div className="flex flex-col items-center gap-4 bg-[#141410] border border-white/10 rounded-[4px] p-6 w-full max-w-[400px] mx-auto px-4">
          <p className="text-white/50 text-[10px] tracking-[0.15em] uppercase text-center">
            Scan with Xaman
          </p>

          <a
            href={deepLink ?? "#"}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontFamily: "'DM Mono', monospace" }}
            className="w-full max-w-[320px] bg-[#FFD700] text-[#0a0a08] text-[13px] tracking-[0.2em] uppercase px-4 md:px-8 py-5 rounded-[2px] hover:bg-[#FFD700]/90 transition-colors cursor-pointer text-center block font-medium mb-6 whitespace-nowrap"
          >
            Open in Xaman →
          </a>

          <img
            src={qrPng}
            alt="Xaman QR code"
            className="w-[240px] h-[240px] min-w-[240px] min-h-[240px] bg-white rounded-[2px] flex-shrink-0"
          />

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