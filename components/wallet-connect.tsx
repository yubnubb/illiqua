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
  const [timedOut, setTimedOut] = useState(false);
  const cleanupWsRef = useRef<(() => void) | null>(null);
  const payloadUuidRef = useRef<string | null>(null);
  const resolvedRef = useRef(false);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const closeSocket = useCallback(() => {
    if (cleanupWsRef.current) {
      cleanupWsRef.current();
      cleanupWsRef.current = null;
    }
  }, []);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  // Close socket / stop polling on unmount
  useEffect(() => () => closeSocket(), [closeSocket]);
  useEffect(() => () => stopPolling(), [stopPolling]);

  // Single completion path for the connect step — called from the
  // WebSocket, the visibilitychange fallback, and the polling fallback, so
  // none of them can duplicate or race the transition into "connected"/"error".
  const handleConnectResolution = useCallback((signed: boolean, address: string | null) => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;

    stopPolling();
    closeSocket();

    if (signed && address) {
      setWalletAddress(address);
      setStatus("connected");
      onConnect?.(address);
    } else if (signed) {
      setStatus("error");
      setError("Could not retrieve wallet address");
    } else {
      setStatus("error");
      setError("Sign in request was rejected");
    }
  }, [closeSocket, stopPolling, onConnect]);

  // One-off status check reused by both the visibilitychange listener and
  // the manual "Check Again" button — does nothing if already resolved.
  const checkConnectStatus = useCallback(async () => {
    const uuid = payloadUuidRef.current;
    if (!uuid || resolvedRef.current) return;

    try {
      const res = await fetch(`/api/xaman/status/${uuid}`);
      const data = await res.json();
      if (data.resolved) {
        handleConnectResolution(data.signed, data.walletAddress ?? null);
      }
    } catch (e) {
      console.log("[Xaman fallback check failed]", e);
    }
  }, [handleConnectResolution]);

  // ── Fallback detection for the connect step ───────────────────────────
  // The WebSocket above is the fast path, but mobile OSes can suspend or
  // kill it while the tab is backgrounded (user switches to the Xaman app
  // to approve). These two independent mechanisms exist purely so a
  // successful sign-in isn't stranded behind a dead socket:
  //   1. visibilitychange — check immediately when the tab regains focus.
  //   2. polling every 4s, capped at 5 minutes (createSignInPayload's
  //      expire: 5, in minutes — polling past that is pointless, Xaman
  //      will never resolve an expired payload).
  // Both call the exact same handleConnectResolution as the WebSocket.
  useEffect(() => {
    if (status !== "pending") return;

    const POLL_INTERVAL_MS = 4000;
    const MAX_DURATION_MS = 5 * 60 * 1000;
    const deadline = Date.now() + MAX_DURATION_MS;

    pollTimerRef.current = setInterval(() => {
      if (Date.now() >= deadline) {
        stopPolling();
        if (!resolvedRef.current) setTimedOut(true);
        return;
      }
      void checkConnectStatus();
    }, POLL_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void checkConnectStatus();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stopPolling();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [status, checkConnectStatus, stopPolling]);

  const startConnect = useCallback(async () => {
    setStatus("loading");
    setError(null);
    closeSocket();
    resolvedRef.current = false;
    setTimedOut(false);

    try {
      const res = await fetch("/api/xaman/connect");
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to create sign in request");
      }

      setQrPng(data.qrPng);
      setDeepLink(data.deepLink);
      payloadUuidRef.current = data.uuid;
      setStatus("pending");

      // Open websocket — Xaman pushes result instantly when user acts
      cleanupWsRef.current = listenToXamanSocket(
        data.websocketUrl,
        async (signed, uuid) => {
          if (signed && uuid) {
            // Fetch wallet address from status API
            const statusRes = await fetch(`/api/xaman/status/${uuid}`);
            const statusData = await statusRes.json();
            handleConnectResolution(true, statusData.walletAddress ?? null);
          } else {
            handleConnectResolution(false, null);
          }
        }
      );

    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "Connection failed");
    }
  }, [closeSocket, handleConnectResolution]);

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
    stopPolling();
    resolvedRef.current = false;
    payloadUuidRef.current = null;
    setStatus("idle");
    setQrPng(null);
    setDeepLink(null);
    setError(null);
    setTimedOut(false);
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
        {timedOut && (
          <div className="border border-[#FFD700]/30 bg-[#FFD700]/5 rounded-[4px] px-4 py-3 w-full max-w-[320px] text-center">
            <p style={{ fontFamily: "'DM Mono', monospace" }} className="text-[11px] text-white/50 leading-relaxed mb-3">
              This is taking longer than expected. If you already approved in Xaman,
              check again below.
            </p>
            <button
              onClick={() => void checkConnectStatus()}
              style={{ fontFamily: "'DM Mono', monospace" }}
              className="text-[10px] tracking-[0.15em] text-[#FFD700]/80 uppercase hover:text-[#FFD700] transition-colors cursor-pointer"
            >
              Check Again
            </button>
          </div>
        )}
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

          {timedOut && (
            <div className="border border-[#FFD700]/30 bg-[#FFD700]/5 rounded-[4px] px-4 py-3 w-full text-center">
              <p style={{ fontFamily: "'DM Mono', monospace" }} className="text-[11px] text-white/50 leading-relaxed mb-3">
                This is taking longer than expected. If you already approved in Xaman,
                check again below.
              </p>
              <button
                onClick={() => void checkConnectStatus()}
                style={{ fontFamily: "'DM Mono', monospace" }}
                className="text-[10px] tracking-[0.15em] text-[#FFD700]/80 uppercase hover:text-[#FFD700] transition-colors cursor-pointer"
              >
                Check Again
              </button>
            </div>
          )}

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