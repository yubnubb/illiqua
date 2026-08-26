"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";

type Mode = "next" | "random" | "pick";
type Step = "email" | "select" | "showcase" | "minting" | "paying" | "settling" | "done" | "error";

type BuyFlowProps = {
  walletAddress: string;
  onComplete?: () => void;
  onStepChange?: (index: number) => void;
};

// Maps internal Step to the 0-4 index used by the left-column step journey
// in app/purchase/page.tsx. "settling" shares an index with "paying" — both
// are the same visual step in that journey, just two phases of it. "error"
// reports nothing — the journey stays on whatever step it was on when
// things broke.
function progressIndexForStep(step: Step): number | null {
  switch (step) {
    case "email":
    case "select":
    case "showcase":
      return 1;
    case "minting":
      return 2;
    case "paying":
    case "settling":
      return 3;
    case "done":
      return 4;
    case "error":
      return null;
  }
}

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };
const PRESET_AMOUNTS = [2, 4, 6, 10];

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
  const [result, setResult] = useState<{ cellNumber: number; tokenId: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [certificateUrl, setCertificateUrl] = useState<string | null>(null);
  const [certificateFound, setCertificateFound] = useState(false);
  const [certificateLoading, setCertificateLoading] = useState(false);
  const [previewCellNumber, setPreviewCellNumber] = useState<number | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(2);
  const [customAmount, setCustomAmount] = useState("");
  const [payingTimedOut, setPayingTimedOut] = useState(false);
  const cleanupWsRef = useRef<(() => void) | null>(null);
  // No more offerId — nothing about "accepting" happens on the buyer's
  // side anymore. cellNumber is what /api/buy/status needs to complete
  // settlement once the buy offer is signed.
  const payingContextRef = useRef<{ cellNumber: number; tokenId: string } | null>(null);
  const payloadUuidRef = useRef<string | null>(null);
  const resolvedRef = useRef(false);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const closeSocket = useCallback(() => {
    if (cleanupWsRef.current) {
      cleanupWsRef.current();
      cleanupWsRef.current = null;
      log("WebSocket closed");
    }
  }, []);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => closeSocket(), [closeSocket]);
  useEffect(() => () => stopPolling(), [stopPolling]);

  // ── Buy offer resolved — signing the buy offer isn't the finish line
  // anymore. Once signed, Illiqua still has to broker-accept before the
  // sale is actually settled. This now makes a real network call and
  // waits on it, rather than immediately declaring victory. Called from
  // the WebSocket, the visibilitychange fallback, and the polling
  // fallback, so none of them can duplicate or race this.
  const handleAcceptResolution = useCallback(async (signed: boolean, uuid: string) => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;

    stopPolling();
    closeSocket();

    const ctx = payingContextRef.current;

    if (!signed || !ctx) {
      log("Buy offer rejected by user");
      setStep("error");
      setError("Buy offer was rejected in Xaman");
      return;
    }

    log("Buy offer signed — settling purchase", ctx);
    setStep("settling");

    try {
      const res = await fetch(`/api/buy/status/${uuid}?cellNumber=${ctx.cellNumber}`);
      const data = await res.json();
      log("GET /api/buy/status ←", data);

      if (data.settled) {
        log("Purchase settled ✓", { cell: data.cell, nft: data.nft });
        setResult({ cellNumber: data.cell.cellNumber, tokenId: data.nft.tokenId });
        setStep("done");
      } else {
        // /api/buy/status has two different failure shapes depending on
        // which branch it fails in — some return settleError, others
        // return a plain error field. Check both rather than silently
        // swallowing whichever one wasn't checked.
        const failureMessage = data.settleError || data.error || "Purchase could not be completed";
        log("Settlement failed ✗", failureMessage);
        setStep("error");
        setError(failureMessage);
      }
    } catch (e) {
      log("Settlement check failed ✗", e);
      setStep("error");
      setError(e instanceof Error ? e.message : "Failed to complete purchase");
    }
  }, [closeSocket, stopPolling]);

  // One-off status check reused by both the visibilitychange listener and
  // the manual "Check Again" button — does nothing if already resolved.
  const checkAcceptStatus = useCallback(async () => {
    const uuid = payloadUuidRef.current;
    if (!uuid || resolvedRef.current) return;

    try {
      const res = await fetch(`/api/xaman/status/${uuid}`);
      const data = await res.json();
      if (data.resolved) {
        void handleAcceptResolution(data.signed, uuid);
      }
    } catch (e) {
      log("Fallback status check failed ✗", e);
    }
  }, [handleAcceptResolution]);

  // ── Fallback detection for the buy-offer step ─────────────────────────
  // The WebSocket above is the fast path, but mobile OSes can suspend or
  // kill it while the tab is backgrounded (user switches to the Xaman app
  // to approve). These two independent mechanisms exist purely so a
  // successful on-chain sign-off isn't stranded behind a dead socket:
  //   1. visibilitychange — check immediately when the tab regains focus.
  //   2. polling every 4s, capped at 10 minutes (createBuyOfferPayload's
  //      expire: 5, in minutes — this cap is intentionally more generous
  //      than that).
  // Both call the exact same handleAcceptResolution as the WebSocket.
  useEffect(() => {
    if (step !== "paying") return;

    const POLL_INTERVAL_MS = 4000;
    const MAX_DURATION_MS = 10 * 60 * 1000;
    const deadline = Date.now() + MAX_DURATION_MS;

    pollTimerRef.current = setInterval(() => {
      if (Date.now() >= deadline) {
        stopPolling();
        if (!resolvedRef.current) {
          log("Buy offer polling timed out");
          setPayingTimedOut(true);
        }
        return;
      }
      void checkAcceptStatus();
    }, POLL_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void checkAcceptStatus();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stopPolling();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [step, checkAcceptStatus, stopPolling]);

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
    if (!num || num < 1 || num > 5000) {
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

  // ── Step: get a certificate to show on the showcase screen ───────────────
  // Pick mode checks certificate_assets first (already on Arweave, fast).
  // If nothing pre-generated exists there, or for next/random modes (which
  // don't have a confirmed cell number until the mint route resolves one),
  // fall back to generating a live on-demand preview.
  useEffect(() => {
    if (step !== "showcase") return;

    let cancelled = false;
    setCertificateLoading(true);
    setCertificateUrl(null);
    setCertificateFound(false);
    setPreviewCellNumber(null);

    const pickedCellNumber = mode === "pick" && cellInput ? parseInt(cellInput, 10) : null;

    const fetchPreview = async () => {
      try {
        const params = new URLSearchParams({ mode });
        if (pickedCellNumber) params.set("cellNumber", pickedCellNumber.toString());

        const res = await fetch(`/api/certificate/preview?${params.toString()}`);
        const data = await res.json();
        log("GET /api/certificate/preview ←", data);

        if (cancelled) return;

        if (data.found) {
          setCertificateUrl(data.certificateDataUri);
          setCertificateFound(true);
          setPreviewCellNumber(data.cellNumber ?? null);
        } else {
          setCertificateFound(false);
          setCertificateUrl(null);
        }
      } catch (e) {
        if (cancelled) return;
        log("Certificate preview failed ✗", e);
        setCertificateFound(false);
        setCertificateUrl(null);
      } finally {
        if (!cancelled) setCertificateLoading(false);
      }
    };

    if (pickedCellNumber) {
      fetch(`/api/cells/certificate?cellNumber=${pickedCellNumber}`)
        .then((res) => res.json())
        .then((data) => {
          if (cancelled) return;
          log("GET /api/cells/certificate ←", data);

          if (data.found && data.certificateUrl) {
            setCertificateUrl(data.certificateUrl);
            setCertificateFound(true);
            setPreviewCellNumber(pickedCellNumber);
            setCertificateLoading(false);
            return;
          }

          void fetchPreview();
        })
        .catch((e) => {
          if (cancelled) return;
          log("Certificate lookup failed ✗", e);
          void fetchPreview();
        });
    } else {
      void fetchPreview();
    }

    return () => {
      cancelled = true;
    };
  }, [step, mode, cellInput]);

  // ── Step: create a buy offer for the NFT the charity already minted ────
  const startPay = useCallback(async (
    cellNumber: number,
    tokenId: string,
    ownerAddress: string,
    amountXrp: number
  ) => {
    log("ENTER startPay", { cellNumber, tokenId, ownerAddress, amountXrp });

    if (!tokenId || !ownerAddress) {
      setStep("error");
      setError("Cell lookup succeeded but the NFT details were incomplete — cannot create a buy offer");
      return;
    }

    payingContextRef.current = { cellNumber, tokenId };
    resolvedRef.current = false;
    setPayingTimedOut(false);
    setStep("paying");

    try {
      const res = await fetch("/api/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tokenId, ownerAddress, amountXrp }),
      });

      const data = await res.json();
      log("POST /api/accept ←", data);

      if (!data.success) throw new Error(data.error || "Failed to create buy offer request");

      setQrPng(data.qrPng);
      setDeepLink(data.deepLink);
      payloadUuidRef.current = data.uuid;
      log("Buy offer payload created — opening websocket", { uuid: data.uuid });

      cleanupWsRef.current = listenToXamanSocket(
        data.websocketUrl,
        (signed) => void handleAcceptResolution(signed, data.uuid)
      );

    } catch (e) {
      log("Buy offer flow failed ✗", e);
      setStep("error");
      setError(e instanceof Error ? e.message : "Failed to start purchase");
    }
  }, [handleAcceptResolution]);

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

  const selectPreset = useCallback((value: number) => {
    setCustomAmount("");
    setPaymentAmount(value);
  }, []);

  const customAmountInvalid = customAmount !== "" && parseFloat(customAmount) < 2;

  // ── Step: validate the cell choice, then move to the certificate showcase ──
  const goToShowcase = useCallback(() => {
    setError(null);
    closeSocket();

    if (mode === "pick" && (!cellInput || parseInt(cellInput, 10) < 1 || parseInt(cellInput, 10) > 5000)) {
      setError("Enter a cell number between 1 and 5,000");
      return;
    }

    if (mode === "pick" && cellAvailability !== "available") {
      setError("Please choose an available cell before continuing");
      return;
    }

    if (!paymentAmount || paymentAmount < 2) {
      setError("Minimum contribution is 2 XRP");
      return;
    }

    log("Proceeding to certificate showcase", { walletAddress, mode, cellInput: cellInput || undefined, paymentAmount });
    setStep("showcase");
  }, [mode, cellInput, cellAvailability, walletAddress, closeSocket, paymentAmount]);

  // ── Step: reserve the cell and look up its NFT — nothing mints here ──────
  // anymore, the charity already minted and listed this cell ahead of time.
  const startMint = useCallback(async () => {
    setError(null);
    closeSocket();

    log("Starting purchase", { walletAddress, mode, cellInput: cellInput || undefined });
    setStep("minting");

    try {
      const requestBody = {
        walletAddress,
        mode,
        paymentAmount,
        ...(mode === "pick" && { cellNumber: parseInt(cellInput, 10) }),
        ...(mode === "random" && previewCellNumber && { cellNumber: previewCellNumber }),
        ...(mode === "next" && previewCellNumber && { cellNumber: previewCellNumber }),
      };
      log("POST /api/mint →", requestBody);

      const res = await fetch("/api/mint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const data = await res.json();
      log("POST /api/mint ←", data);

      if (!data.success) throw new Error(data.error || "Failed to reserve cell");

      void startPay(data.cell.cellNumber, data.nft.tokenId, data.nft.ownerAddress, data.amountXrp);
    } catch (e) {
      log("Reservation failed ✗", e);
      setStep("error");
      setError(e instanceof Error ? e.message : "Reservation failed");
    }
  }, [mode, cellInput, walletAddress, paymentAmount, previewCellNumber, closeSocket, startPay]);

  const reset = () => {
    log("Flow reset");
    closeSocket();
    stopPolling();
    resolvedRef.current = false;
    payloadUuidRef.current = null;
    payingContextRef.current = null;
    setStep("select");
    setQrPng(null);
    setDeepLink(null);
    setResult(null);
    setError(null);
    setCertificateUrl(null);
    setCertificateFound(false);
    setCertificateLoading(false);
    setPaymentAmount(2);
    setCustomAmount("");
    setPayingTimedOut(false);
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
            Each cell is a unique position in the artwork grid. 100 columns, 50 rows, 5,000 cells total.
          </p>

          <p style={MONO} className="text-[11px] tracking-[0.05em] text-white/25 text-center mb-8">
            This purchase requires the Xaman wallet connected above — that&apos;s where your
            certificate will be delivered ({walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}).{" "}
            <a
              href="/getting-started"
              className="text-white/45 underline hover:text-white/70 transition-colors"
            >
              New to digital assets? Get one here
            </a>
          </p>

          <div className="flex flex-col gap-4 w-full">
            {([
              { id: "next" as Mode, title: "Next Available", desc: "We assign you the next cell in sequence. Simple and easy." },
              { id: "random" as Mode, title: "Surprise Me", desc: "We pick a random cell anywhere in the 5,000 cell grid." },
              { id: "pick" as Mode, title: "Choose a Number", desc: "Enter any number between 1 and 5,000 to pick your exact cell." },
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
                      max={5000}
                      value={cellInput}
                      onChange={(e) => setCellInput(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      placeholder="Cell number (1 - 5,000)"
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
                          `Cell #${parseInt(cellInput, 10).toString().padStart(4, "0")} is available`}
                        {cellAvailability === "taken" &&
                          `Cell #${parseInt(cellInput, 10).toString().padStart(4, "0")} is already claimed. Please choose another.`}
                        {cellAvailability === "invalid" &&
                          "Please enter a number between 1 and 5,000"}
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

          <div className="mt-8 w-full">
            <p style={MONO} className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-4">
              Choose your contribution
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {PRESET_AMOUNTS.map((amount) => {
                const isSelected = customAmount === "" && paymentAmount === amount;
                return (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => selectPreset(amount)}
                    style={MONO}
                    className={
                      isSelected
                        ? "border border-[#FFD700]/60 bg-[#FFD700]/[0.06] rounded-[2px] text-[11px] tracking-[0.1em] uppercase text-[#FFD700]/90 py-3"
                        : "border border-white/15 rounded-[2px] text-[11px] tracking-[0.1em] uppercase text-white/40 py-3 hover:border-white/35 hover:text-white/70 transition-colors cursor-pointer"
                    }
                  >
                    {amount} XRP
                  </button>
                );
              })}
            </div>

            <p style={MONO} className="mt-4 text-[10px] text-white/25">
              Or enter a custom amount (minimum 2 XRP)
            </p>

            <input
              type="number"
              min={2}
              step={1}
              value={customAmount}
              onChange={(e) => {
                const val = e.target.value;
                setCustomAmount(val);
                const num = parseFloat(val);
                if (val !== "" && !Number.isNaN(num)) {
                  setPaymentAmount(num);
                }
              }}
              placeholder="Custom XRP amount"
              className="mt-2 w-full bg-transparent border border-white/15 rounded-[2px] px-4 py-3 text-[13px] text-white/80 placeholder-white/25 outline-none focus:border-white/40 transition-colors"
            />

            {customAmountInvalid && (
              <p style={MONO} className="mt-2 text-red-400/80 text-[11px]">
                Minimum contribution is 2 XRP
              </p>
            )}
          </div>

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
            onClick={goToShowcase}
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

      {step === "showcase" && (
        <div className="flex flex-col items-center w-full max-w-[480px] mx-auto text-center">
          <h1 style={SERIF} className="text-[40px] font-light text-white/92 mb-8">
            Your certificate
          </h1>

          {certificateLoading ? (
            <div className="w-full max-w-[400px] aspect-[3/4] flex items-center justify-center mb-6">
              <div className="w-6 h-6 border-2 border-white/20 border-t-[#FFD700]/70 rounded-full animate-spin" />
            </div>
          ) : certificateFound && certificateUrl ? (
            <img
              src={certificateUrl}
              alt="Your certificate"
              className="w-full max-w-[400px] border border-[#FFD700]/50 rounded-[2px] mb-6"
            />
          ) : (
            <div className="w-full max-w-[400px] aspect-[3/4] bg-white/[0.02] border border-[#FFD700]/20 rounded-[2px] flex items-center justify-center mb-6">
              <p style={MONO} className="text-[12px] text-white/30 tracking-[0.1em] uppercase">
                Certificate generating...
              </p>
            </div>
          )}

          {certificateFound && certificateUrl && previewCellNumber !== null && (
            <div className="flex flex-col items-center mb-2">
              <p style={SERIF} className="italic text-[28px] text-white/80">
                Cell #{previewCellNumber.toString().padStart(4, "0")}
              </p>
              {mode !== "pick" && (
                <p style={MONO} className="mt-1 text-[10px] text-white/25 text-center">
                  Your exact cell number is confirmed when you mint.
                </p>
              )}
            </div>
          )}

          <p style={MONO} className="text-[12px] text-white/35 mb-10 leading-relaxed max-w-[400px]">
            This is your certificate. It will be permanently stored on the XRP
            Ledger and Arweave.
          </p>

          <button
            onClick={startMint}
            style={MONO}
            className="w-full bg-[#FFD700] text-[#0a0a08] text-[13px] tracking-[0.25em] uppercase py-5 rounded-[2px] hover:bg-[#FFD700]/90 transition-colors cursor-pointer"
          >
            Buy for {paymentAmount} XRP
          </button>

          <button
            onClick={reset}
            style={MONO}
            className="mt-6 text-[10px] tracking-[0.15em] text-white/25 uppercase hover:text-white/50 transition-colors"
          >
            Cancel
          </button>
        </div>
      )}

      {step === "minting" && (
        <div className="flex flex-col items-center w-full max-w-[480px] mx-auto text-center">
          <h1 style={SERIF} className="text-[40px] font-light text-white/92 mb-8">
            Confirming your cell
          </h1>

          <div className="flex flex-col items-center gap-6 mt-4 w-full max-w-[400px]">
            <div className="w-6 h-6 border-2 border-white/20 border-t-[#FFD700]/70 rounded-full animate-spin" />
            <div className="flex flex-col items-center gap-1 w-full">
              <p style={MONO} className="text-[12px] text-white/60 uppercase tracking-[0.1em]">
                {["Reserving your cell", "Confirming with the charity", "Preparing your offer", "Almost there..."][mintStage]}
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
              Please keep this window open.
            </p>
          </div>
        </div>
      )}

      {step === "paying" && qrPng && (
        <div className="flex flex-col items-center w-full max-w-[480px] mx-auto text-center">
          <h1 style={SERIF} className="text-[40px] font-light text-white/92 mb-8">
            Confirm your offer of {paymentAmount} XRP
          </h1>

          <div className="flex flex-col items-center gap-4 bg-[#141410] border border-white/10 rounded-[4px] p-6 w-full max-w-[400px] mx-auto px-4">
            <div className="flex flex-col gap-2 w-full">
              {[
                "Open your Xaman app on your phone",
                "Scan the QR code below",
                `Review and slide to confirm your offer of ${paymentAmount} XRP. Your certificate follows once the sale settles.`,
              ].map((line, i) => (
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

            {payingTimedOut && (
              <div className="border border-[#FFD700]/30 bg-[#FFD700]/5 rounded-[4px] px-4 py-3 w-full">
                <p style={MONO} className="text-[11px] text-white/50 leading-relaxed mb-3">
                  This is taking longer than expected. If you already approved in Xaman,
                  your purchase may still be settling — check again below.
                </p>
                <button
                  onClick={() => void checkAcceptStatus()}
                  style={MONO}
                  className="text-[10px] tracking-[0.15em] text-[#FFD700]/80 uppercase hover:text-[#FFD700] transition-colors cursor-pointer"
                >
                  Check Again
                </button>
              </div>
            )}

            <button
              onClick={reset}
              style={MONO}
              className="text-[10px] tracking-[0.15em] text-white/25 uppercase hover:text-white/50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {step === "settling" && (
        <div className="flex flex-col items-center w-full max-w-[480px] mx-auto text-center">
          <h1 style={SERIF} className="text-[40px] font-light text-white/92 mb-8">
            Completing your purchase
          </h1>

          <div className="flex flex-col items-center gap-6 mt-4 w-full max-w-[400px]">
            <div className="w-6 h-6 border-2 border-white/20 border-t-[#FFD700]/70 rounded-full animate-spin" />
            <p style={MONO} className="text-[12px] text-white/60 uppercase tracking-[0.1em]">
              Your offer was confirmed — settling the sale on-chain
            </p>
            <p style={MONO} className="text-[11px] text-white/25 text-center">
              Please keep this window open for a few more seconds.
            </p>
          </div>
        </div>
      )}

      {step === "done" && result && (
        <div className="flex flex-col items-center text-center">
          <h1 style={SERIF} className="text-[44px] font-light text-white/92 mb-3">
            You own Cell #{result.cellNumber.toString().padStart(4, "0")}
          </h1>
          <p style={MONO} className="text-[12px] tracking-[0.2em] text-[#FFD700]/70 uppercase mb-8">
            Delivered to your Xaman wallet
          </p>

          <div style={{ ...SERIF, color: "#c8c4b8" }} className="text-[64px] font-light leading-none mb-10">
            #{result.cellNumber.toString().padStart(4, "0")}
          </div>

          <div className="border border-[#FFD700]/40 bg-[#FFD700]/[0.05] rounded-[2px] px-6 py-4 max-w-[420px] mb-10">
            <p style={MONO} className="text-[11px] text-white/60 leading-relaxed">
              Your certificate has arrived in your Xaman wallet. The name and image may
              take a few minutes to appear. This is completely normal and resolves
              automatically.
            </p>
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