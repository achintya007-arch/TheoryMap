"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Status = "activating" | "done" | "error" | "no-email";

const TIERS = ["299", "499", "999"];

export default function SuccessPage() {
  const [status, setStatus] = useState<Status>("activating");
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    // Razorpay redirect params — required for the API to verify the payment
    // signature. If they're absent, the buyer didn't arrive from a real Razorpay
    // callback, so activation will (correctly) be refused server-side.
    const razorpay = {
      razorpay_payment_id: params.get("razorpay_payment_id") || "",
      razorpay_payment_link_id: params.get("razorpay_payment_link_id") || "",
      razorpay_payment_link_reference_id:
        params.get("razorpay_payment_link_reference_id") || "",
      razorpay_payment_link_status:
        params.get("razorpay_payment_link_status") || "",
      razorpay_signature: params.get("razorpay_signature") || "",
    };
    const hasRazorpayProof =
      razorpay.razorpay_payment_id &&
      razorpay.razorpay_payment_link_id &&
      razorpay.razorpay_payment_link_status &&
      razorpay.razorpay_signature;

    // Tier: ?tier= query param wins; fall back to what we stored before
    // redirecting to checkout.
    let tier = params.get("tier") || "";
    let email = "";
    try {
      email = localStorage.getItem("tm_email") || "";
      if (!tier) tier = localStorage.getItem("tm_tier") || "";
    } catch {
      // localStorage unavailable.
    }
    if (!TIERS.includes(tier)) tier = "299"; // safe default for the lowest tier

    if (!email || !hasRazorpayProof) {
      setStatus("no-email");
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/activate-by-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, tier, ...razorpay }),
        });
        if (cancelled) return;
        if (!res.ok) {
          setStatus("error");
          return;
        }
        try {
          localStorage.removeItem("tm_email");
          localStorage.removeItem("tm_tier");
        } catch {
          // ignore
        }
        setStatus("done");
        // Re-run the server components (root layout) so the nav picks up the
        // freshly-set tm_access cookie and drops the lock icons without a hard
        // reload.
        router.refresh();
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
    // router from useRouter() is stable, so this still runs only once on mount.
  }, [router]);

  return (
    <main className="mx-auto max-w-3xl">
      <div className="mb-1 font-mono text-xs uppercase tracking-wider text-link">
        Founding Member
      </div>

      {status === "activating" && (
        <>
          <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            Activating your access…
          </h1>
          <p className="mt-4 max-w-prose text-lg text-muted">
            One moment while we unlock your founding membership.
          </p>
        </>
      )}

      {status === "done" && (
        <>
          <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            You&apos;re in. Welcome to TheoryMap.
          </h1>
          <p className="mt-4 max-w-prose text-lg text-muted">
            Your founding membership is active on this device. Thank you for
            backing TheoryMap early.
          </p>
          <section className="mt-10 rounded-md border border-line bg-card p-5">
            <h2 className="font-display text-lg font-medium text-ink">What next</h2>
            <ul className="mt-3 space-y-2 text-ink/90">
              <li>
                Full access is unlocked right here — every concept&apos;s complete
                relationship map, the connect tool, and all roadmaps.
              </li>
              <li>
                We&apos;ve also emailed you a personal access link. Open it on any
                other device to unlock access there too.
              </li>
              <li>
                Lost access or switched devices? Reply to that email and we&apos;ll
                re-send your link.
              </li>
            </ul>
          </section>
          <div className="mt-8">
            <Link
              href="/"
              className="inline-block rounded-md bg-accent px-5 py-3 font-medium text-white no-underline transition-colors hover:bg-accent-hover"
            >
              Start exploring
            </Link>
          </div>
        </>
      )}

      {status === "no-email" && (
        <>
          <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            Almost there.
          </h1>
          <p className="mt-4 max-w-prose text-lg text-muted">
            If you just paid, check your inbox — we send a personal access link to
            the email you used. Open that link to unlock full access. Didn&apos;t
            get it? Reply to your payment receipt and we&apos;ll sort it out.
          </p>
          <div className="mt-8">
            <Link
              href="/founding"
              className="inline-block rounded-md border border-accent px-5 py-3 font-medium text-link no-underline transition-colors hover:bg-accent/10"
            >
              Back to founding page
            </Link>
          </div>
        </>
      )}

      {status === "error" && (
        <>
          <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            We couldn&apos;t finish activating.
          </h1>
          <p className="mt-4 max-w-prose text-lg text-muted">
            Your payment is safe. We just couldn&apos;t unlock access
            automatically. Check your inbox for your access link, or reply to your
            payment receipt and we&apos;ll activate you manually.
          </p>
          <div className="mt-8">
            <Link
              href="/"
              className="inline-block rounded-md border border-accent px-5 py-3 font-medium text-link no-underline transition-colors hover:bg-accent/10"
            >
              Back to TheoryMap
            </Link>
          </div>
        </>
      )}
    </main>
  );
}
