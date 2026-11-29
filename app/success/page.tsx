"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Status =
  | "activating"
  | "done"
  | "error"
  | "no-email"
  // Cheat-sheet (one-off product) states — never grant founding access.
  | "cs-loading"
  | "cs-ready"
  | "cs-error";

const TIERS = ["299", "499", "999"];

// Optional founder contact shown on the cheat-sheet screens so a buyer who lost
// the link can ask for a resend. Falls back to the Razorpay receipt if unset.
const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;

export default function SuccessPage() {
  const [status, setStatus] = useState<Status>("activating");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [paymentRef, setPaymentRef] = useState("");
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    // Razorpay redirect params — required for the API to verify the payment
    // signature. If they're absent, the buyer didn't arrive from a real Razorpay
    // callback, so activation/download will (correctly) be refused server-side.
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

    setPaymentRef(razorpay.razorpay_payment_id);

    let cancelled = false;

    // ---- Cheat-sheet flow (₹149 product) — entirely separate from founding ----
    if (params.get("product") === "cheatsheet") {
      if (!hasRazorpayProof) {
        setStatus("cs-error");
        return;
      }
      let csEmail = "";
      try {
        csEmail = localStorage.getItem("tm_cs_email") || "";
      } catch {
        // ignore
      }
      setStatus("cs-loading");
      (async () => {
        try {
          const res = await fetch("/api/cheatsheet-download", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: csEmail, ...razorpay }),
          });
          if (cancelled) return;
          const data = (await res.json().catch(() => ({}))) as { url?: string };
          if (!res.ok || !data.url) {
            setStatus("cs-error");
            return;
          }
          try {
            localStorage.removeItem("tm_cs_email");
          } catch {
            // ignore
          }
          setDownloadUrl(data.url);
          setStatus("cs-ready");
        } catch {
          if (!cancelled) setStatus("cs-error");
        }
      })();
      return () => {
        cancelled = true;
      };
    }

    // ---- Founding activation flow (unchanged) ----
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

  // Shared helper: the "lost the link?" recovery line for cheat-sheet screens.
  const recovery = (
    <p className="mt-6 text-sm text-muted">
      {paymentRef && (
        <>
          Your payment ID: <span className="font-mono text-ink">{paymentRef}</span>
          <br />
        </>
      )}
      Lost the page?{" "}
      {SUPPORT_EMAIL ? (
        <>
          Email{" "}
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=Cheat%20Sheet%20resend`}
            className="text-link no-underline hover:text-link-hover"
          >
            {SUPPORT_EMAIL}
          </a>{" "}
          with your payment ID and I&apos;ll resend it.
        </>
      ) : (
        <>Reply to your Razorpay payment receipt with your payment ID and I&apos;ll resend it.</>
      )}
    </p>
  );

  return (
    <main className="mx-auto max-w-3xl">
      {/* ---------------- Cheat-sheet screens ---------------- */}
      {(status === "cs-loading" || status === "cs-ready" || status === "cs-error") && (
        <div className="mb-1 font-mono text-xs uppercase tracking-wider text-link">
          Fretboard Cheat Sheet
        </div>
      )}

      {status === "cs-loading" && (
        <>
          <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            Preparing your download…
          </h1>
          <p className="mt-4 max-w-prose text-lg text-muted">
            One moment while we confirm your payment.
          </p>
        </>
      )}

      {status === "cs-ready" && (
        <>
          <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            Thanks — your cheat sheet is ready.
          </h1>
          <p className="mt-4 max-w-prose text-lg text-muted">
            8 printable pages of the fretboard, pentatonic boxes, movable chord
            shapes, and the circle of fifths. The link below works for one hour.
          </p>
          <div className="mt-8">
            <a
              href={downloadUrl}
              className="inline-block rounded-md bg-accent px-6 py-3.5 font-medium text-white no-underline transition-colors hover:bg-accent-hover"
            >
              Download the PDF
            </a>
          </div>
          {recovery}
          <div className="mt-8">
            <Link
              href="/concepts"
              className="text-sm text-link no-underline hover:text-link-hover"
            >
              Browse the concepts →
            </Link>
          </div>
        </>
      )}

      {status === "cs-error" && (
        <>
          <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            We couldn&apos;t prepare your download.
          </h1>
          <p className="mt-4 max-w-prose text-lg text-muted">
            Your payment is safe. We just couldn&apos;t generate your link
            automatically.
          </p>
          {recovery}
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

      {/* ---------------- Founding screens (unchanged) ---------------- */}
      {(status === "activating" ||
        status === "done" ||
        status === "no-email" ||
        status === "error") && (
        <div className="mb-1 font-mono text-xs uppercase tracking-wider text-link">
          Founding Member
        </div>
      )}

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
              href="/pricing"
              className="inline-block rounded-md border border-accent px-5 py-3 font-medium text-link no-underline transition-colors hover:bg-accent/10"
            >
              Back to pricing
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
