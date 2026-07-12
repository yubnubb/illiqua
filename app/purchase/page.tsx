"use client";

import { useCallback, useState } from "react";
import WalletConnect from "@/components/wallet-connect";
import BuyFlow from "@/components/buy-flow";
import BetaGate from "@/components/beta-gate";
import WaitlistForm from "@/components/waitlist-form";

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

const STEPS = [
  { label: "Connect Wallet", description: "Connect your Xaman wallet to get started" },
  { label: "Choose Your Cell", description: "Pick next available, random, or your own number" },
  { label: "Pay 2 XRP", description: "Approve the payment in your Xaman app" },
  { label: "Accept and Done", description: "Accept your certificate into your wallet" },
];

export default function PurchasePage() {
  const [wallet, setWallet] = useState<string | null>(null);
  const [showBetaGate, setShowBetaGate] = useState(false);
  const [betaUnlocked, setBetaUnlocked] = useState(false);
  const [triggerConnect, setTriggerConnect] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnectClick = () => {
    setIsConnecting(true);
    if (betaUnlocked) {
      setTriggerConnect(true);
    } else {
      setShowBetaGate(true);
    }
  };

  const handleStepChange = useCallback((index: number) => {
    setCurrentStep(index);
  }, []);

  return (
    <main className="flex flex-col md:flex-row min-h-screen bg-[#0a0a08]">

      {/* Slim top bar, floats above both columns */}
      <nav className="fixed top-0 inset-x-0 z-30 flex items-center justify-between px-4 md:px-8 py-5">
        <a
          href="/"
          style={MONO}
          className="text-[12px] tracking-[0.18em] text-white/60 uppercase hover:text-white/90 transition-colors"
        >
          Illiqua
        </a>
        {wallet && (
          <div
            style={MONO}
            className="flex items-center gap-3 border border-white/10 rounded-[2px] px-3 py-1.5 bg-[#0a0a08]/90 backdrop-blur-sm"
          >
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
              <span className="text-white/60 text-[10px] tracking-[0.05em]">
                {wallet.slice(0, 6)}...{wallet.slice(-4)}
              </span>
            </div>
            <a
              href={`/account?wallet=${encodeURIComponent(wallet)}`}
              className="text-white/25 text-[9px] uppercase tracking-[0.1em] hover:text-white/60 transition-colors cursor-pointer"
            >
              My Collection
            </a>
          </div>
        )}
      </nav>

      {/* Beta gate modal — shown as overlay when needed */}
      {showBetaGate && (
        <BetaGate
          onUnlock={() => {
            setBetaUnlocked(true);
            setShowBetaGate(false);
            setTriggerConnect(true);
          }}
        />
      )}

      {/* Left column - step journey */}
      <div className="w-full md:w-[40%] md:min-h-screen border-b md:border-b-0 md:border-r border-[#FFD700]/20 flex flex-col md:justify-center gap-4 p-4 md:p-10 pt-20 md:pt-24">

        {/* Mobile — simple progress indicator only */}
        {currentStep >= 0 && currentStep < STEPS.length && (
          <div className="flex md:hidden items-center justify-between">
            <span style={MONO} className="text-[10px] tracking-[0.15em] text-[#FFD700] uppercase">
              Step {currentStep + 1} of {STEPS.length}
            </span>
            <span style={MONO} className="text-[10px] tracking-[0.1em] text-white/40 uppercase">
              {STEPS[currentStep].label}
            </span>
          </div>
        )}

        {/* Desktop — full step journey */}
        <div className="hidden md:flex md:flex-col gap-4">
          {STEPS.map((step, i) => (
            <div
              key={step.label}
              className={`p-6 rounded-[4px] border transition-all ${
                i === currentStep
                  ? "border-[#FFD700]/60 bg-[#FFD700]/5 text-[#FFD700]"
                  : i < currentStep
                  ? "border-white/10 text-white/25"
                  : "border-transparent text-white/15"
              }`}
            >
              <div style={MONO} className="text-[13px] tracking-[0.15em] uppercase mb-2">
                {i < currentStep && <span className="text-[#FFD700]/70 mr-1.5">✓</span>}
                Step {i + 1}
              </div>
              <div style={SERIF} className="text-[28px] italic">
                {step.label}
              </div>
              <div style={MONO} className="text-[11px] mt-2 opacity-70">
                {step.description}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right column - current step content */}
      <div className="w-full md:w-[60%] min-h-screen flex flex-col items-center justify-center p-6 md:p-16 pt-24">
        {!wallet ? (
          <>
            {!isConnecting && (
              <div className="flex flex-col items-center w-full max-w-[520px] mx-auto text-center">
                <h1
                  style={SERIF}
                  className="text-[38px] md:text-[58px] font-light leading-[1.05] tracking-[-0.01em] text-white/92 text-center"
                >
                  Own a piece of
                  <br />
                  <em className="text-white/40 italic">Ominous Ripples</em>
                </h1>

                <p
                  style={MONO}
                  className="mt-6 text-[13px] tracking-[0.08em] text-white/35 uppercase leading-relaxed max-w-[440px]"
                >
                  A signed Shepard Fairey original. 100,000 certificates. One XRP Ledger.
                </p>

                <div className="mt-12 flex flex-col gap-4 w-full max-w-[420px] text-left">
                  {[
                    "Connect your Xaman wallet to get started",
                    "Choose which cell of the artwork you want to own",
                    "Pay 2 XRP and receive your certificate instantly",
                  ].map((line) => (
                    <div key={line} style={MONO} className="flex items-start gap-3 text-[13px] text-white/45 leading-relaxed">
                      <span className="text-[#FFD700]/60 mt-0.5">•</span>
                      {line}
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleConnectClick}
                  style={MONO}
                  className="mt-14 w-full sm:w-auto bg-white/90 text-[#0a0a08] text-[13px] tracking-[0.25em] uppercase px-8 md:px-14 py-5 rounded-[2px] hover:bg-white transition-colors cursor-pointer"
                >
                  Connect Wallet
                </button>

                <p style={MONO} className="mt-5 text-[10px] tracking-[0.1em] text-white/20 max-w-[360px]">
                  You will need the Xaman app on your phone. It is free to download.
                </p>

                {/* Waitlist — subtle, below the main CTA, hidden once wallet connects */}
                <WaitlistForm />

                <a
                  href="/gallery"
                  style={MONO}
                  className="mt-8 text-[10px] tracking-[0.15em] text-white/25 uppercase hover:text-white/50 transition-colors"
                >
                  Or view the live gallery →
                </a>
              </div>
            )}

            <WalletConnect
              trigger={triggerConnect}
              fullScreen={true}
              onConnect={(address) => {
                setWallet(address);
                setTriggerConnect(false);
                setIsConnecting(false);
              }}
              onCancel={() => {
                setTriggerConnect(false);
                setIsConnecting(false);
              }}
            />
          </>
        ) : (
          <BuyFlow
            walletAddress={wallet}
            onComplete={() => {
              setWallet(null);
              setCurrentStep(0);
            }}
            onStepChange={handleStepChange}
          />
        )}
      </div>
    </main>
  );
}
