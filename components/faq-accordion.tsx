"use client";

import { useState, useEffect } from "react";

const MONO = { fontFamily: "'DM Mono', monospace" };

type FaqItem = {
  id: string;
  question: string;
  answer: React.ReactNode;
};

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "how-it-works",
    question: "How does Illiqua work?",
    answer:
      "A physical artwork is donated, divided into thousands of individually numbered cells, and each cell is offered as a charitable contribution. When you contribute, you receive a certificate, a permanent on-chain record, for the cell you funded.",
  },
  {
    id: "artwork",
    question: "What happens to the artwork itself?",
    answer:
      "It stays fully intact. Cells are a way of crowdfunding its value for charity, not a way of dividing the physical piece. The artwork remains in proper storage and may be exhibited publicly from time to time.",
  },
  {
    id: "fees",
    question: "What percentage goes to charity?",
    answer:
      "90% of every contribution goes directly to the charity partner. The remaining 10% covers Illiqua's operating costs, certificate issuance, legal structuring, wallet infrastructure, storage, and ongoing platform operations.",
  },
  {
    id: "investment",
    question: "Is my certificate an investment?",
    answer: (
      <>
        No. A certificate documents a charitable contribution, it does not represent
        ownership of the artwork, a financial return, or any guarantee of future value.
        See our{" "}
        <a href="/disclaimer" className="text-[#FFD700]/60 hover:text-[#FFD700] transition-colors">
          Disclaimer
        </a>{" "}
        for the full details.
      </>
    ),
  },
  {
    id: "recorded",
    question: "How is my contribution recorded?",
    answer:
      "On the XRP Ledger, a public and permanent blockchain. Your certificate and its transaction are independently verifiable by anyone, at any time.",
  },
  {
    id: "contact",
    question: "What if I have another question?",
    answer: (
      <>
        Reach us any time at{" "}
        <a href="mailto:admin@illiqua.art" className="text-[#FFD700]/60 hover:text-[#FFD700] transition-colors">
          admin@illiqua.art
        </a>
        .
      </>
    ),
  },
];

export default function FaqAccordion() {
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());

  // If the URL arrives with a hash matching a question id, expand it
  // immediately so a direct link (e.g. /faq#fees) shows the answer without
  // requiring an extra click.
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (FAQ_ITEMS.some((item) => item.id === hash)) {
      setOpenIds(new Set([hash]));
    }
  }, []);

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div style={MONO} className="flex flex-col gap-4">
      {FAQ_ITEMS.map((item) => {
        const isOpen = openIds.has(item.id);
        return (
          <div key={item.id} id={item.id} className="border border-white/10 rounded-[4px] bg-white/[0.02]">
            <button
              type="button"
              onClick={() => toggle(item.id)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
            >
              <span className="text-[15px] text-white/80">{item.question}</span>
              <span
                className={`text-[#FFD700]/60 text-[18px] leading-none transition-transform flex-shrink-0 ${isOpen ? "rotate-45" : ""}`}
              >
                +
              </span>
            </button>
            {isOpen && (
              <div className="px-6 pb-6">
                <p className="text-[14px] leading-relaxed text-white/45">{item.answer}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
