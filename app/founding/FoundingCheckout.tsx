"use client";

import { useRef, useState } from "react";

// Razorpay payment links (live). The buyer's email is collected here and stashed
// in localStorage so /success can activate the membership after the redirect
// back from Razorpay (the webhook was unreliable for capturing email).
const TIERS = [
  {
    value: "299",
    price: "₹299",
    href: "https://rzp.io/rzp/I3cihx1p",
    highlight: false,
    benefits: ["Full access, lifetime", "Your name on the site", "Locked-in lowest price"],
  },
  {
    value: "499",
    price: "₹499",
    href: "https://rzp.io/rzp/j4LLoNZd",
    highlight: true,
    benefits: [
      "Everything in ₹299",
      "3 concept requests",
      "1 theory clarity call with the founder",
    ],
  },
  {
    value: "999",
    price: "₹999",
    href: "https://rzp.io/rzp/WnnH1DNA",
    highlight: false,
    benefits: [
      "Everything in ₹499",
      "Unlimited concept requests",
      "3 clarity calls + direct WhatsApp access",
      "Only 5 slots",
    ],
  },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function FoundingCheckout() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function flagEmail(message: string) {
    setError(message);
    // Pull attention to the field that's blocking checkout.
    inputRef.current?.focus();
    inputRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  function startCheckout(tierValue: string, href: string) {
    const trimmed = email.trim();
    if (!trimmed) {
      flagEmail("Enter your email first — we send your access link there after payment.");
      return;
    }
    if (!EMAIL_RE.test(trimmed)) {
      flagEmail("That doesn't look like a valid email address.");
      return;
    }
    setError("");
    // Stash for /success to read after Razorpay redirects back. Tier is also
    // stored so /success works even if the callback URL carries no ?tier=.
    try {
      localStorage.setItem("tm_email", trimmed);
      localStorage.setItem("tm_tier", tierValue);
    } catch {
      // localStorage unavailable (private mode) — proceed anyway; /success will
      // fall back to the ?tier= query param and ask the buyer for their email.
    }
    window.location.href = href;
  }

  return (
    <div className="mt-6">
      <label className="block">
        <span className="mb-1 block font-mono text-xs uppercase tracking-wide text-muted">
          Your email <span className="text-accent">*</span>
        </span>
        <input
          ref={inputRef}
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError("");
          }}
          placeholder="you@example.com"
          autoComplete="email"
          aria-required="true"
          aria-invalid={error ? "true" : undefined}
          className={`w-full max-w-md rounded-md border bg-card px-4 py-3 text-base text-ink placeholder-muted outline-none focus:border-accent ${
            error ? "border-red-500" : "border-line"
          }`}
        />
      </label>
      {error ? (
        <p className="mt-2 text-sm font-medium text-red-400" role="alert">
          {error}
        </p>
      ) : (
        <p className="mt-2 text-sm text-muted">
          Required — we&apos;ll send your access link here after payment. Use the
          same email at Razorpay checkout.
        </p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {TIERS.map((tier) => (
          <div
            key={tier.value}
            className={`flex flex-col rounded-md border p-5 ${
              tier.highlight ? "border-accent bg-accent/[0.08]" : "border-line bg-card"
            }`}
          >
            {tier.highlight && (
              <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-link">
                ★ Best value
              </div>
            )}
            <div className="font-display text-3xl font-semibold text-ink">
              {tier.price}
            </div>
            <div className="mt-1 font-mono text-xs uppercase tracking-wide text-muted">
              Founding Member
            </div>
            <ul className="mt-4 flex-1 space-y-2 text-sm text-ink/90">
              {tier.benefits.map((b) => (
                <li key={b}>· {b}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => startCheckout(tier.value, tier.href)}
              className={`mt-5 rounded-md px-4 py-3 text-center font-medium transition-colors ${
                tier.highlight
                  ? "bg-accent text-white hover:bg-accent-hover"
                  : "border border-accent text-link hover:bg-accent/10"
              }`}
            >
              Pay {tier.price}
            </button>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted">
        Payments are processed securely by Razorpay — UPI, cards, and net banking
        supported.
      </p>
    </div>
  );
}
