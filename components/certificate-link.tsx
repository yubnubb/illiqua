"use client";

import { useState, useEffect } from "react";

function isCertificateReady(mintedAt: string): boolean {
  const mintTime = new Date(mintedAt.endsWith("Z") ? mintedAt : mintedAt + "Z").getTime();
  const now = Date.now();
  const tenMinutes = 10 * 60 * 1000;
  return (now - mintTime) > tenMinutes;
}

export default function CertificateLink({
  mintedAt,
  certificateArweaveUrl,
}: {
  mintedAt: string;
  certificateArweaveUrl: string;
}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(isCertificateReady(mintedAt));
  }, [mintedAt]);

  if (ready) {
    return (
      <a
        href={certificateArweaveUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={{ fontFamily: "'DM Mono', monospace" }}
        className="text-[10px] tracking-[0.15em] text-[#FFD700]/60 uppercase hover:text-[#FFD700] transition-colors"
      >
        View Certificate
      </a>
    );
  }

  return (
    <button
      onClick={() =>
        alert(
          "Your certificate is being permanently stored on Arweave. This takes a few minutes to complete. Please try again shortly — this message will disappear once your certificate is ready."
        )
      }
      style={{ fontFamily: "'DM Mono', monospace" }}
      className="text-[10px] tracking-[0.15em] text-white/20 uppercase cursor-pointer"
    >
      View Certificate
    </button>
  );
}
