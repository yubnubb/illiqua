"use client";
import { useState } from "react";
import BetaGate from "@/components/beta-gate";

const MONO = { fontFamily: "'DM Mono', monospace" };

export default function GatedPurchaseButton() {
  const [showGate, setShowGate] = useState(false);

  return (
    <>
      {showGate && (
        <BetaGate
          onCancel={() => setShowGate(false)}
          onUnlock={() => {
            window.location.href = "/purchase";
          }}
        />
      )}
      <button
        onClick={() => setShowGate(true)}
        style={MONO}
        className="bg-white/90 text-[#0a0a08] text-[12px] tracking-[0.15em] uppercase px-5 py-3.5 rounded-[2px] hover:bg-white transition-colors cursor-pointer text-center w-full"
      >
        Purchase a Cell
      </button>
    </>
  );
}