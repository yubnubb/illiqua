export type FaqItem = {
  id: string;
  question: string;
  answer: React.ReactNode;
};

export const FAQ_ITEMS: FaqItem[] = [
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
    answer: (
      <>
        90% of every contribution goes directly to the charity partner. The remaining
        10% covers Illiqua&apos;s operating costs, certificate issuance, legal
        structuring, wallet infrastructure, storage, and ongoing platform operations.
        See the full breakdown on our{" "}
        <a href="/about#money-goes" className="text-[#FFD700]/60 hover:text-[#FFD700] transition-colors">
          About page
        </a>
        .
      </>
    ),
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
