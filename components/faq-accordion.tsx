"use client";

import { useState, useEffect } from "react";
import { FAQ_ITEMS } from "@/lib/content/faq";

const MONO = { fontFamily: "'DM Mono', monospace" };

type FaqAccordionProps = {
  ids?: string[];
};

export default function FaqAccordion({ ids }: FaqAccordionProps) {
  const items = ids
    ? ids.map((id) => FAQ_ITEMS.find((item) => item.id === id)).filter((item) => item !== undefined)
    : FAQ_ITEMS;

  const [openIds, setOpenIds] = useState<Set<string>>(new Set());

  // If the URL arrives with a hash matching a question id, expand it
  // immediately so a direct link (e.g. /faq#fees) shows the answer without
  // requiring an extra click.
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (items.some((item) => item.id === hash)) {
      setOpenIds(new Set([hash]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      {items.map((item) => {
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
