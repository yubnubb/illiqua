"use client";

import { useState, useEffect } from "react";

const MONO = { fontFamily: "'DM Mono', monospace" };

function isCertificateReady(mintedAt: string): boolean {
  // Postgres/PostgREST can return a timestamptz in any of three shapes:
  // "...Z" (already valid), "...+00:00" / "...+00" (already valid, just
  // not the literal "Z"), or a bare "YYYY-MM-DD HH:MM:SS" with no
  // timezone info at all (ambiguous — needs "Z" appended, or the browser
  // treats it as local time). The old check only handled the first and
  // third shapes — blindly appending "Z" to the second produced an
  // invalid, unparseable string.
  const hasTimezoneInfo = /Z$|[+-]\d{2}:?\d{2}$/.test(mintedAt);
  const normalized = hasTimezoneInfo ? mintedAt : mintedAt + "Z";
  const mintTime = new Date(normalized).getTime();

  if (Number.isNaN(mintTime)) {
    // If this still can't be parsed, don't silently hide the certificate
    // forever — fail open instead, so a parsing edge case doesn't
    // permanently mask something that's actually ready.
    return true;
  }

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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6">
          <div className="max-w-[480px] w-full bg-[#0a0a08] border border-[#FFD700]/40 rounded-[4px] p-10 flex flex-col items-center gap-6 text-center">
            <p style={MONO} className="text-[16px] leading-relaxed text-white/70">
              Your certificate is being permanently stored on Arweave. This takes a few minutes to
              complete. Please try again shortly, this message will disappear once your certificate
              is ready.
            </p>
            <button
              onClick={() => setShowPendingNotice(false)}
              style={MONO}
              className="text-[12px] tracking-[0.2em] text-white/40 uppercase hover:text-white/70 transition-colors cursor-pointer border border-white/15 px-8 py-3 rounded-[2px] hover:border-white/35"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </>
  );
}