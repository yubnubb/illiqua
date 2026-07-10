"use client";

const STEPS = ["Connect Wallet", "Choose Your Cell", "Pay", "Accept and Done"];

const MONO = { fontFamily: "'DM Mono', monospace" };

export default function PurchaseProgress({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <div className="flex items-center justify-center gap-8 mb-14 flex-wrap">
      {STEPS.map((label, i) => {
        const stepNum = i + 1;
        const isCompleted = stepNum < current;
        const isCurrent = stepNum === current;

        return (
          <div
            key={label}
            style={MONO}
            className={`pb-2 text-[10px] tracking-[0.2em] uppercase whitespace-nowrap ${
              isCurrent
                ? "text-[#FFD700] border-b border-[#FFD700]"
                : isCompleted
                ? "text-white/30"
                : "text-white/15"
            }`}
          >
            {isCompleted && <span className="text-[#FFD700]/70 mr-1.5">✓</span>}
            {stepNum}. {label}
          </div>
        );
      })}
    </div>
  );
}
