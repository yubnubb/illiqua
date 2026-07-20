"use client";

import { useState, useEffect } from "react";

const MONO = { fontFamily: "'DM Mono', monospace" };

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
  const [showPendingNotice, setShowPendingNotice] = useState(false);

  useEffect(() => {
    setReady(isCertificateReady(mintedAt));
  }, [mintedAt]);

  if (ready) {
    return (
      <a
        href={certificateArweaveUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={MONO}
        className="text-[10px] tracking-[0.15em] text-[#FFD700]/60 uppercase hover:text-[#FFD700] transition-colors"
      >
        View Certificate
      </a>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowPendingNotice(true)}
        style={MONO}
        className="text-[10px] tracking-[0.15em] text-white/20 uppercase cursor-pointer"
      >
        View Certificate
      </button>

      {showPendingNotice && (
        <div className="fixed bottom-6 right-6 z-50 max-w-[340px] bg-white/[0.03] border border-[#FFD700]/30 rounded-[4px] p-5">
          <p style={MONO} className="text-[11px] leading-relaxed text-white/60">
            Your certificate is being permanently stored on Arweave. This takes a few minutes to
            complete. Please try again shortly, this message will disappear once your certificate
            is ready.
          </p>
          <button
            onClick={() => setShowPendingNotice(false)}
            style={MONO}
            className="mt-4 text-[10px] tracking-[0.15em] text-white/40 uppercase hover:text-white/70 transition-colors cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}
    </>
  );
}
