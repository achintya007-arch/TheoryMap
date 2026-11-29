"use client";

import { useState } from "react";

// The ₹149 Fretboard Cheat Sheet — a one-off digital product, separate from the
// founding tiers. The Razorpay link comes from an env var so the TEST link
// (preview) and LIVE link (production) can differ with no code change.
const CHEATSHEET_URL = process.env.NEXT_PUBLIC_CHEATSHEET_URL;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BULLETS =
  "8 printable pages: every note on the neck, the 5 pentatonic boxes, 10 movable chord shapes, chords in every key, and the circle of fifths.";

export default function CheatSheetCard() {
  const [email, setEmail] = useState("");

  function buy() {
    if (!CHEATSHEET_URL) return;
    const trimmed = email.trim();
    // Email is optional here (the download link is signature-gated, not email-
    // gated). Stash it only if valid, so /success can record it for resends.
    try {
      if (trimmed && EMAIL_RE.test(trimmed)) {
        localStorage.setItem("tm_cs_email", trimmed);
      }
    } catch {
      // localStorage unavailable — proceed; the record falls back to the
      // Razorpay payment email.
    }
    window.location.href = CHEATSHEET_URL;
  }

  return (
    <div className="rounded-lg border border-line bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-xl font-semibold text-ink">
          Fretboard Cheat Sheet
        </h3>
        <div className="font-display text-2xl font-semibold text-ink">₹149</div>
      </div>
      <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">
        One-off download · not a membership
      </div>
      <p className="mt-3 text-sm text-ink/90">{BULLETS}</p>

      <label className="mt-4 block">
        <span className="mb-1 block font-mono text-xs uppercase tracking-wide text-muted">
          Email <span className="text-muted">(optional — for your receipt)</span>
        </span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          className="w-full max-w-md rounded-md border border-line bg-paper px-4 py-3 text-base text-ink placeholder-muted outline-none focus:border-accent"
        />
      </label>

      {CHEATSHEET_URL ? (
        <button
          type="button"
          onClick={buy}
          className="mt-4 rounded-md border border-accent px-5 py-3 font-medium text-link transition-colors hover:bg-accent/10"
        >
          Buy the cheat sheet — ₹149
        </button>
      ) : (
        <p className="mt-4 text-sm text-muted">Coming soon.</p>
      )}
      <p className="mt-3 text-xs text-muted">
        Delivered instantly as a download after payment. You&apos;ll also get a
        link you can reopen for an hour. Processed securely by Razorpay.
      </p>
    </div>
  );
}
