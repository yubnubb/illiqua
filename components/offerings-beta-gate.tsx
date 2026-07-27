"use client";
import { useState } from "react";
import BetaGate from "@/components/beta-gate";

type Props = {
  children: React.ReactNode;
};

export default function OfferingsBetaGate({ children }: Props) {
  const [unlocked, setUnlocked] = useState(false);
  const [showGate, setShowGate] = useState(true);

  return (
    <>
      {showGate && (
        <BetaGate
          onUnlock={() => {
            setUnlocked(true);
            setShowGate(false);
          }}
        />
      )}
      {unlocked && children}
    </>
  );
}
