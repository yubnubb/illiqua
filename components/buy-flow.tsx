"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";

type Mode = "next" | "random" | "pick";
type Step = "email" | "select" | "paying" | "minting" | "accepting" | "done" | "error";

type BuyFlowProps = {
  walletAddress: string;
  onComplete?: () => void;
  onStepChange?: (index: number) => void;
};

// Maps internal Step to the 0-4 index used by the left-column step journey
// in app/purchase/page.tsx. "error" reports nothing — the journey stays on
// whatever step it was on when things broke.
function progressIndexForStep(step: Step): number | null {
  switch (step) {
    case "email":
    case "select":
      return 1;
    case "paying":
    case "minting":
      return 2;
    case "accepting":
      return 3;
    case "done":
      return 4;
    case "error":
      return null;
  }
}

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

function log(label: string, data?: unknown) {
  console.log(`%c[Illiqua] ${label}`, "color:#FFD700;font-weight:bold", data ?? "");
}

// Open a Xaman websocket and call onResolved when the user acts.
// Returns a cleanup fn that closes the socket.
function listenToXamanSocket(
  websocketUrl: string,
  onResolved: (signed: boolean) => void
): () => void {
  const ws = new WebSocket(websocketUrl);

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (typeof msg.signed === "boolean" && msg.payload_uuidv4) {
        onResolved(msg.signed);
        ws.close();
      }
    } catch {
      // keepalive frames — ignore
    }
  };

  ws.onerror = () => ws.close();

  return () => {
    if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
      ws.close();
    }
  };
}

export default function BuyFlow({ walletAddress, onComplete, onStepChange }: BuyFlowProps) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("next");
  const [cellInput, setCellInput] = useState("");
  const [cellAvailability, setCellAvailability] = useState<"idle" | "checking" | "available" | "taken" | "invalid">("idle");
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [emailSubmitting, setEmailSubmitting] = useState(false);
  const [qrPng, setQrPng] = useState<string | null>(null);
  const [deepLink, setDeepLink] = useState<string | null>(null);
  const [mintSeconds, setMintSeconds] = useState(0);
  const [mintStage, setMintStage] = useState(0);
  const [result, setResult] = useState<{ cellNumber: number; tokenId: string; offerId: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cleanupWsRef = useRef<(() => void) | null>(null);

  const closeSocket = useCallback(() => {
    if (cleanupWsRef.current) {
      cleanupWsRef.current();
      cleanupWsRef.current = null;
      log("WebSocket closed");
    }
  }, []);

  useEffect(() => () => closeSocket(), [closeSocket]);

  useEffect(() => {
    const idx = progressIndexForStep(step);
    if (idx !== null) onStepChange?.(idx);
  }, [step, onStepChange]);

  // ── Debounced availability check for "pick" mode ──────────────────────
  useEffect(() => {
    if (mode !== "pick" || !cellInput) {
      setCellAvailability("idle");
      return;
    }

    const num = parseInt(cellInput, 10);
    if (!num || num < 1 || num > 100000) {
      setCellAvailability("invalid");
      return;
    }

    setCellAvailability("checking");

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/cells/check?cellNumber=${num}`);
        const data = await res.json();
        setCellAvailability(data.available ? "available" : data.reason === "invalid" ? "invalid" : "taken");
      } catch (e) {
        log("Cell availability check failed ✗", e);
        setCellAvailability("idle");
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [mode, cellInput]);

  useEffect(() => {
    if (step !== "minting") return;
    setMintSeconds(0);
    setMintStage(0);

    const secondsTimer = setInterval(() => {
      setMintSeconds(s => s + 1);
    }, 1000);

    const stageTimers = [
      setTimeout(() => setMintStage(1), 2000),
      setTimeout(() => setMintStage(2), 8000),
      setTimeout(() => setMintStage(3), 15000),
    ];

    return () => {
      clearInterval(secondsTimer);
      stageTimers.forEach(t => clearTimeout(t));
    };
  }, [step]);

  // ── Step: accept the NFT offer once minted ───────────────────────────
  const startAccept = useCallback(async (offerId: string, cellNumber: number, tokenId: string) => {
    log("ENTER startAccept", { offerId, cellNumber, tokenId });

    if (!offerId) {
      setStep("error");
      setError("Mint succeeded but no offer ID was returned — cannot deliver certificate");
      return;
    }

    setStep("accepting");

    try {
      const res = await fetch("/api/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offerId }),
      });

      const data = await res.json();
      log("POST /api/accept ←", data);

      if (!data.success) throw new Error(data.error || "Failed to create accept request");

      setQrPng(data.qrPng);
      setDeepLink(data.deepLink);
      log("Accept payload created — opening websocket", { uuid: data.uuid });

      // Replace polling with websocket for accept step
      cleanupWsRef.current = listenToXamanSocket(
        data.websocketUrl,
        (signed) => {
          if (signed) {
            log("Certificate accepted ✓", { cellNumber, tokenId });
            setResult({ cellNumber, tokenId, offerId });
            setStep("done");
          } else {
            log("Accept rejected by user");
            setStep("error");
            setError("Certificate acceptance was rejected in Xaman");
          }
        }
      );

    } catch (e) {
      log("Accept flow failed ✗", e);
      setStep("error");
      setError(e instanceof Error ? e.message : "Failed to start certificate acceptance");
    }
  }, []);

  // ── Step: optional email capture, shown before mode selection ────────
  const submitEmail = useCallback(async () => {
    if (!email) {
      setStep("select");
      return;
    }

    setEmailSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/holders/update-email", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress, email }),
      });

      const data = await res.json();
      log("PATCH /api/holders/update-email ←", data);

      if (!data.success) throw new Error(data.error || "Failed to save email");

      setStep("select");
    } catch (e) {
      log("Email update failed ✗", e);
      setError(e instanceof Error ? e.message : "Failed to save email");
    } finally {
      setEmailSubmitting(false);
    }
  }, [email, walletAddress]);

  const skipEmail = useCallback(() => {
    log("Email capture skipped");
    setStep("select");
  }, []);

  const startBuy = useCallback(async () => {
    setError(null);
    closeSocket();

    if (mode === "pick" && (!cellInput || parseInt(cellInput, 10) < 1 || parseInt(cellInput, 10) > 100000)) {
      setError("Enter a cell number between 1 and 100,000");
      return;
    }

    if (mode === "pick" && cellAvailability !== "available") {
      setError("Please choose an available cell before continuing");
      return;
    }

    log("Starting purchase", { walletAddress, mode, cellInput: cellInput || undefined });
    setStep("paying");

    try {
      const requestBody = {
        walletAddress,
        mode,
        ...(mode === "pick" && { cellNumber: parseInt(cellInput, 10) }),
      };
      log("POST /api/buy →", requestBody);

      const res = await fetch("/api/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const data = await res.json();
      log("POST /api/buy ←", data);

      if (!data.success) throw new Error(data.error || "Failed to start purchase");

      setQrPng(data.qrPng);
      setDeepLink(data.deepLink);
      log("Payment payload created — opening websocket", { uuid: data.uuid });

      const query = new URLSearchParams({
        wallet: walletAddress,
        mode,
        ...(mode === "pick" && { cellNumber: cellInput }),
      });

      // Replace polling with websocket for payment detection
      cleanupWsRef.current = listenToXamanSocket(
        data.websocketUrl,
        async (signed) => {
          if (!signed) {
            log("Payment rejected by user");
            setStep("error");
            setError("Payment was rejected in Xaman");
            return;
          }

          // Payment signed — show minting spinner and trigger mint via status route
          log("Payment signed in Xaman — triggering mint");
          setStep("minting");

          // Poll the buy status route until mint completes.
          // This is server-side work (XRPL mint + Arweave upload) that can
          // take 30-60s — we still need to poll here but this is our own
          // server, not the Xaman API, so no rate limit risk.
          const mintPoll = setInterval(async () => {
            try {
              const statusUrl = `/api/buy/status/${data.uuid}?${query.toString()}`;
              const statusRes = await fetch(statusUrl);
              const statusData = await statusRes.json();

              log("Mint poll ←", statusData);

              if (statusData.minted) {
                clearInterval(mintPoll);
                log("Mint complete ✓", statusData);
                void startAccept(
                  statusData.nft.offerId,
                  statusData.cell.cellNumber,
                  statusData.nft.tokenId
                );
              }

              if (statusData.mintError) {
                clearInterval(mintPoll);
                log("Mint failed ✗", statusData.mintError);
                setStep("error");
                setError(statusData.mintError);
              }
            } catch (pollError) {
              log("Mint poll error (will retry)", pollError);
            }
          }, 3000);
        }
      );

    } catch (e) {
      log("Purchase failed ✗", e);
      setStep("error");
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  }, [mode, cellInput, cellAvailability, walletAddress, closeSocket, startAccept]);

  const reset = () => {
    log("Flow reset");
    closeSocket();
    setStep("select");
    setQrPng(null);
    setDeepLink(null);
    setResult(null);
    setError(null);
  };

  return (
    <div style={MONO} className="w-full flex flex-col items-center">

      {step === "email" && (
        <div className="flex flex-col items-center w-full max-w-[480px] mx-auto text-center">
          <h1 style={SERIF} className="text-[40px] font-light text-white/92 mb-4">
            Stay in the loop
          </h1>
          <p style={MONO} className="text-[12px] tracking-[0.05em] text-white/35 mb-10 leading-relaxed max-w-[400px]">
            Get updates on your cell. This is optional — you can skip it.
          </p>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full bg-transparent border border-white/15 rounded-[2px] px-5 py-4 text-[14px] text-white/80 placeholder-white/25 outline-none focus:border-white/40 transition-colors"
          />

          {error && (
            <p className="text-red-400/80 text-[12px] mt-4">{error}</p>
          )}

          <button
            onClick={submitEmail}
            disabled={emailSubmitting}
            style={MONO}
            className="mt-8 w-full bg-white/90 text-[#0a0a08] text-[13px] tracking-[0.25em] uppercase py-5 rounded-[2px] hover:bg-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {emailSubmitting ? "Saving..." : "Continue"}
          </button>

          <button
            onClick={skipEmail}
            style={MONO}
            className="mt-6 text-[10px] tracking-[0.15em] text-white/25 uppercase hover:text-white/50 transition-colors"
          >
            Skip
          </button>
        </div>
      )}

      {step === "select" && (
        <div className="flex flex-col items-center w-full max-w-[560px] mx-auto">
          <h1 style={SERIF} className="text-[44px] font-light text-white/92 text-center mb-4">
            Choose your cell
          </h1>
          <p style={MONO} className="text-[12px] tracking-[0.05em] text-white/35 text-center max-w-[480px] mb-12 leading-relaxed">
            Each cell is a unique position in the artwork grid. 400 columns, 250 rows, 100,000 cells total.
          </p>

          <p style={MONO} className="text-[11px] tracking-[0.05em] text-white/25 text-center mb-8">
            This purchase requires the Xaman wallet connected above — that&apos;s where your
            certificate will be delivered ({walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}).{" "}
            <a
              href="/getting-started"
              className="text-white/45 underline hover:text-white/70 transition-colors"
            >
              New to crypto? Get one here
            </a>
          </p>

          <div className="flex flex-col gap-4 w-full">
            {([
              { id: "next" as Mode, title: "Next Available", desc: "We assign you the next cell in sequence. Simple and easy." },
              { id: "random" as Mode, title: "Surprise Me", desc: "We pick a random cell anywhere in the 100,000 cell grid." },
              { id: "pick" as Mode, title: "Choose a Number", desc: "Enter any number between 1 and 100,000 to pick your exact cell." },
            ]).map((m) => (
              <div
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`cursor-pointer rounded-[2px] border p-6 transition-colors ${
                  mode === m.id
                    ? "border-[#FFD700]/60 bg-[#FFD700]/[0.06]"
                    : "border-white/12 bg-white/[0.02] hover:border-white/25"
                }`}
              >
                <p style={MONO} className={`text-[13px] tracking-[0.15em] uppercase mb-2 ${mode === m.id ? "text-[#FFD700]/90" : "text-white/70"}`}>
                  {m.title}
                </p>
                <p style={MONO} className="text-[12px] text-white/35 leading-relaxed">
                  {m.desc}
                </p>

                {m.id === "pick" && mode === "pick" && (
                  <>
                    <input
                      type="number"
                      min={1}
                      max={100000}
                      value={cellInput}
                      onChange={(e) => setCellInput(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      placeholder="Cell number (1 – 100,000)"
                      className="mt-4 w-full bg-transparent border border-white/15 rounded-[2px] px-4 py-3 text-[13px] text-white/80 placeholder-white/25 outline-none focus:border-[#FFD700]/40 transition-colors"
                    />

                    {cellAvailability !== "idle" && (
                      <p
                        style={MONO}
                        className={`mt-2 text-[11px] ${
                          cellAvailability === "checking"
                            ? "text-white/30"
                            : cellAvailability === "available"
                            ? "text-green-400/80"
                            : "text-red-400/80"
                        }`}
                      >
                        {cellAvailability === "checking" &&
                          "Checking availability..."}
                        {cellAvailability === "available" &&
                          `Cell #${parseInt(cellInput, 10).toString().padStart(6, "0")} is available`}
                        {cellAvailability === "taken" &&
                          `Cell #${parseInt(cellInput, 10).toString().padStart(6, "0")} is already claimed. Please choose another.`}
                        {cellAvailability === "invalid" &&
                          "Please enter a number between 1 and 100,000"}
                      </p>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>

          {error && (
            <p className="text-red-400/80 text-[12px] mt-6 text-center">{error}</p>
          )}

          <div className="border-l-2 border-[#FFD700]/50 pl-4 mt-8 w-full">
            <p style={MONO} className="text-[12px] leading-relaxed text-white/55">
              When you buy a certificate, the artwork is kept safe, cared for, and
              permanent. You are not buying a fragment of the canvas. You are buying
              your place in something larger, a permanent on-chain record that says
              you were here and this small corner of the artwork is yours. The piece
              is held in proper storage and as the community grows, we plan to bring
              it out for yearly viewings, and one day perhaps a permanent gallery of
              community owned works. Your certificate is yours to keep, display, or
              trade. The artwork stays whole.
            </p>
          </div>

          <button
            onClick={startBuy}
            style={MONO}
            className="mt-10 w-full bg-white/90 text-[#0a0a08] text-[13px] tracking-[0.25em] uppercase py-5 rounded-[2px] hover:bg-white transition-colors cursor-pointer"
          >
            Continue
          </button>

          <button
            onClick={() => onComplete?.()}
            style={MONO}
            className="mt-6 text-[10px] tracking-[0.15em] text-white/25 uppercase hover:text-white/50 transition-colors"
          >
            ← Back
          </button>
        </div>
      )}

      {(step === "paying" || step === "minting") && (
        <div className="flex flex-col items-center w-full max-w-[480px] mx-auto text-center">
          <h1 style={SERIF} className="text-[40px] font-light text-white/92 mb-8">
            Approve your payment
          </h1>

          {step === "paying" && qrPng && (
            <div className="flex flex-col items-center gap-4 bg-[#141410] border border-white/10 rounded-[4px] p-6 w-full max-w-[400px] mx-auto px-4">
              <div className="flex flex-col gap-2 w-full">
                {["Open your Xaman app on your phone", "Scan the QR code below", "Approve the payment of 2 XRP"].map((line, i) => (
                  <p key={line} style={MONO} className="text-[12px] text-white/40 text-left">
                    {i + 1}. {line}
                  </p>
                ))}
              </div>

              <a
                href={deepLink ?? "#"}
                target="_blank"
                rel="noopener noreferrer"
                style={MONO}
                className="w-full max-w-[320px] bg-[#FFD700] text-[#0a0a08] text-[11px] tracking-[0.2em] uppercase px-4 md:px-8 py-5 rounded-[2px] hover:bg-[#FFD700]/90 transition-colors cursor-pointer text-center block font-medium mb-6"
              >
                Mobile Users — Tap To Open Xaman
              </a>

              <img
                src={qrPng}
                alt="Xaman QR code"
                className="w-[240px] h-[240px] min-w-[240px] min-h-[240px] bg-white rounded-[2px] flex-shrink-0"
              />

              <button
                onClick={reset}
                style={MONO}
                className="text-[10px] tracking-[0.15em] text-white/25 uppercase hover:text-white/50 transition-colors"
              >
                Cancel
              </button>
            </div>
          )}

          {step === "minting" && (
            <div className="flex flex-col items-center gap-6 mt-4 w-full max-w-[400px]">
              <div className="w-6 h-6 border-2 border-white/20 border-t-[#FFD700]/70 rounded-full animate-spin" />
              <div className="flex flex-col items-center gap-1 w-full">
                <p style={MONO} className="text-[12px] text-white/60 uppercase tracking-[0.1em]">
                  {["Reserving your cell", "Minting on XRP Ledger", "Creating your sell offer", "Almost there..."][mintStage]}
                </p>
                <p style={MONO} className="text-[11px] text-white/30">
                  {mintSeconds}s
                </p>
              </div>
              <div className="w-full h-[2px] bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#FFD700] transition-all duration-1000"
                  style={{ width: ["5%", "35%", "65%", "85%"][mintStage] }}
                />
              </div>
              <p style={MONO} className="text-[11px] text-white/25 text-center">
                Your payment is confirmed. Please keep this window open.
              </p>
            </div>
          )}
        </div>
      )}

      {step === "accepting" && qrPng && (
        <div className="flex flex-col items-center w-full max-w-[480px] mx-auto text-center">
          <h2 style={SERIF} className="text-[32px] italic text-white/90 text-center mb-2">
            One last step
          </h2>
          <p style={MONO} className="text-[12px] text-white/40 tracking-[0.1em] text-center mb-8">
            Your NFT is minted and waiting. Tap the button below to accept it into your Xaman wallet.
          </p>

          <div className="flex flex-col items-center gap-4 bg-[#141410] border border-white/10 rounded-[4px] p-6 w-full max-w-[400px] mx-auto px-4">
            <div style={MONO} className="flex flex-col gap-3 w-full">
              <div className="flex items-start gap-3">
                <span className="text-[#FFD700]/60 text-[11px] mt-0.5 w-4 shrink-0">1.</span>
                <span className="text-[11px] text-white/40 leading-relaxed">Tap the gold button below to open Xaman</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[#FFD700]/60 text-[11px] mt-0.5 w-4 shrink-0">2.</span>
                <span className="text-[11px] text-white/40 leading-relaxed">Review and slide to accept your certificate</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[#FFD700]/60 text-[11px] mt-0.5 w-4 shrink-0">3.</span>
                <span className="text-[11px] text-white/40 leading-relaxed text-left">Return here, your collection will appear automatically</span>
              </div>
            </div>

            <a
              href={deepLink ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              style={MONO}
              className="w-full max-w-[320px] bg-[#FFD700] text-[#0a0a08] text-[11px] tracking-[0.2em] uppercase px-4 md:px-8 py-5 rounded-[2px] hover:bg-[#FFD700]/90 transition-colors cursor-pointer text-center block font-medium mb-6"
            >
              Mobile Users — Tap To Open Xaman
            </a>

            <img
              src={qrPng}
              alt="Xaman QR code"
              className="w-[240px] h-[240px] min-w-[240px] min-h-[240px] bg-white rounded-[2px] flex-shrink-0"
            />
          </div>
        </div>
      )}

      {step === "done" && result && (
        <div className="flex flex-col items-center text-center">
          <h1 style={SERIF} className="text-[44px] font-light text-white/92 mb-3">
            You own Cell #{result.cellNumber.toString().padStart(6, "0")}
          </h1>
          <p style={MONO} className="text-[12px] tracking-[0.2em] text-[#FFD700]/70 uppercase mb-8">
            Delivered to your Xaman wallet
          </p>

          <div style={{ ...SERIF, color: "#c8c4b8" }} className="text-[64px] font-light leading-none mb-10">
            #{result.cellNumber.toString().padStart(6, "0")}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <button
              onClick={() => {
                log("Purchase complete, redirecting to account", { walletAddress });
                router.push(`/account?wallet=${encodeURIComponent(walletAddress)}`);
              }}
              style={MONO}
              className="bg-white/90 text-[#0a0a08] text-[12px] tracking-[0.2em] uppercase px-10 py-4 rounded-[2px] hover:bg-white transition-colors cursor-pointer"
            >
              View My Collection
            </button>
            <button
              onClick={reset}
              style={MONO}
              className="border border-white/15 text-white/40 text-[12px] tracking-[0.2em] uppercase px-10 py-4 rounded-[2px] hover:border-white/35 hover:text-white/70 transition-colors cursor-pointer"
            >
              Buy Another Cell
            </button>
          </div>

          <p style={MONO} className="mt-8 text-white/15 text-[9px] break-all max-w-[400px] text-center">
            {result.tokenId}
          </p>
        </div>
      )}

      {step === "error" && (
        <div className="flex flex-col items-center text-center max-w-[480px] mx-auto">
          <h1 style={SERIF} className="text-[36px] font-light text-white/85 mb-4">
            Something went wrong
          </h1>
          <p style={MONO} className="text-[12px] text-red-400/80 mb-10 leading-relaxed">
            {error}
          </p>

          <button
            onClick={reset}
            style={MONO}
            className="bg-white/90 text-[#0a0a08] text-[12px] tracking-[0.2em] uppercase px-10 py-4 rounded-[2px] hover:bg-white transition-colors cursor-pointer"
          >
            Try Again
          </button>

          <button
            onClick={() => {
              reset();
              onComplete?.();
            }}
            style={MONO}
            className="mt-6 text-[10px] tracking-[0.15em] text-white/25 uppercase hover:text-white/50 transition-colors"
          >
            Start Over
          </button>
        </div>
      )}
    </div>
  );
}
