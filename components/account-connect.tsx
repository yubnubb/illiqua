"use client";

import { useRouter } from "next/navigation";
import WalletConnect from "@/components/wallet-connect";

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

export default function AccountConnect() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center text-center max-w-[420px] mx-auto">
      <h1 style={SERIF} className="text-[34px] font-light italic text-white/90 mb-4">
        View Your Collection
      </h1>
      <p style={MONO} className="text-[12px] text-white/40 leading-relaxed mb-10">
        Connect your Xaman wallet below to view the certificates you own.
      </p>

      <WalletConnect
        onConnect={(address) => {
          router.push(`/account?wallet=${encodeURIComponent(address)}`);
        }}
      />

      <a
        href="/getting-started"
        style={MONO}
        className="mt-8 text-white/30 text-[10px] uppercase tracking-[0.15em] hover:text-white/60 transition-colors"
      >
        New to digital assets? Get a Xaman wallet
      </a>
    </div>
  );
}
