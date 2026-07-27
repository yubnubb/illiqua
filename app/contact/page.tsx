"use client";

import { useState, FormEvent } from "react";

const MONO = { fontFamily: "'DM Mono', monospace" };
const SERIF = { fontFamily: "'Cormorant Garamond', serif" };

type Status = "idle" | "submitting" | "success" | "error";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setStatus("submitting");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to send message");

      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  return (
    <main className="relative w-full flex flex-col bg-[#0a0a08] overflow-x-hidden">
      <section className="relative flex flex-col items-center px-6 md:px-10 py-24">
        <div className="w-full max-w-[560px] flex flex-col items-center text-center">
          <p style={MONO} className="text-[14px] tracking-[0.25em] text-[#FFD700]/70 uppercase mb-10">
            Illiqua · Contact
          </p>

          <h1 style={SERIF} className="text-[48px] md:text-[64px] italic font-light leading-[1.1] text-[#f5f0e8] mb-6">
            Get in touch.
          </h1>

          <p style={MONO} className="text-[15px] leading-relaxed text-white/45 max-w-[480px] mb-14">
            Whether you are an artist, a charity, or simply curious about what we are
            building, we would love to hear from you.
          </p>

          {status === "success" ? (
            <div className="flex flex-col items-center gap-3 py-10">
              <p style={SERIF} className="text-[28px] italic text-[#f5f0e8]">
                Message sent.
              </p>
              <p style={MONO} className="text-[13px] text-white/40">
                We will be in touch soon.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="w-full flex flex-col gap-6 text-left">
              <div className="flex flex-col gap-2">
                <label style={MONO} className="text-[11px] tracking-[0.15em] uppercase text-white/30">
                  Your name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="bg-transparent border border-white/15 rounded-[2px] px-4 py-3 text-[14px] text-white/80 placeholder-white/25 outline-none focus:border-white/40 transition-colors w-full"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label style={MONO} className="text-[11px] tracking-[0.15em] uppercase text-white/30">
                  Your email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="bg-transparent border border-white/15 rounded-[2px] px-4 py-3 text-[14px] text-white/80 placeholder-white/25 outline-none focus:border-white/40 transition-colors w-full"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label style={MONO} className="text-[11px] tracking-[0.15em] uppercase text-white/30">
                  Your message
                </label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you are working on, or just say hello."
                  className="bg-transparent border border-white/15 rounded-[2px] px-4 py-3 text-[14px] text-white/80 placeholder-white/25 outline-none focus:border-white/40 transition-colors w-full resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={status === "submitting"}
                style={MONO}
                className="w-full sm:w-auto bg-white/90 text-[#0a0a08] text-[13px] tracking-[0.2em] uppercase px-8 py-4 rounded-[2px] hover:bg-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {status === "submitting" ? "Sending..." : "Send Message"}
              </button>

              {status === "error" && (
                <p className="text-red-400/70 text-[12px]">
                  Something went wrong. Please try again or email us directly at
                  admin@illiqua.art
                </p>
              )}
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
