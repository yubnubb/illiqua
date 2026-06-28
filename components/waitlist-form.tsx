"use client";

import { useState } from "react";

export default function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async () => {
    if (!email) return;
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (data.success) {
        setStatus("done");
      } else {
        setErrorMsg(data.error ?? "Something went wrong");
        setStatus("error");
      }
    } catch {
      setErrorMsg("Something went wrong");
      setStatus("error");
    }
  };

  if (status === "done") {
    return (
      <p
        className="text-[10px] text-white/30 tracking-[0.1em] mt-2"
        style={{ fontFamily: "'DM Mono', monospace" }}
      >
        You are on the list.
      </p>
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-2 w-full max-w-[380px]" style={{ fontFamily: "'DM Mono', monospace" }}>
      <div className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder="your@email.com"
          className="flex-1 bg-transparent border border-white/15 rounded-[2px] px-4 py-2.5 text-[11px] text-white/70 placeholder-white/25 outline-none focus:border-white/35 transition-colors"
        />
        <button
          onClick={handleSubmit}
          disabled={status === "loading"}
          className="border border-white/15 px-5 py-2.5 text-[10px] tracking-[0.15em] text-white/40 uppercase rounded-[2px] hover:border-white/35 hover:text-white/60 transition-colors disabled:opacity-40 cursor-pointer"
        >
          {status === "loading" ? "..." : "Join Waitlist"}
        </button>
      </div>
      {status === "error" && (
        <p className="text-[10px] text-red-400/70">{errorMsg}</p>
      )}
    </div>
  );
}