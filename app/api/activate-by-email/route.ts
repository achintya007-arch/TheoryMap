// Activates a founding membership from the post-checkout /success page. Given
// the buyer's email + tier and the Razorpay redirect-signature params, verifies
// the signature against RAZORPAY_KEY_SECRET, then mints a token, records the
// member, emails the activation link, and sets the tm_access cookie so the
// buyer is unlocked immediately on this device.
//
// Without a valid Razorpay redirect signature, the request is rejected (400).
// This closes the prior hole where anyone could POST {email, tier} and get
// access without paying.

import crypto from "crypto";
import { NextResponse } from "next/server";
import { generateToken, setAuthCookie, type Tier } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { activationUrl, sendWelcomeEmail } from "@/lib/email";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIERS: Tier[] = ["299", "499", "999"];

// Razorpay redirect signature: HMAC-SHA256 over
//   "{payment_link_id}|{payment_link_reference_id}|{payment_link_status}|{payment_id}"
// keyed with RAZORPAY_KEY_SECRET, hex-encoded.
function razorpaySignatureValid(
  paymentLinkId: string,
  paymentLinkReferenceId: string,
  paymentLinkStatus: string,
  paymentId: string,
  signature: string,
  secret: string
): boolean {
  const payload = `${paymentLinkId}|${paymentLinkReferenceId}|${paymentLinkStatus}|${paymentId}`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(signature, "utf8");
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export async function POST(request: Request) {
  let body: {
    email?: unknown;
    tier?: unknown;
    razorpay_payment_id?: unknown;
    razorpay_payment_link_id?: unknown;
    razorpay_payment_link_reference_id?: unknown;
    razorpay_payment_link_status?: unknown;
    razorpay_signature?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const tier = typeof body.tier === "string" ? body.tier : "";

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }
  if (!TIERS.includes(tier as Tier)) {
    return NextResponse.json({ error: "Invalid tier" }, { status: 400 });
  }

  // Razorpay redirect-signature verification — proof that the caller is
  // arriving from a real, captured payment on this account.
  const paymentId =
    typeof body.razorpay_payment_id === "string" ? body.razorpay_payment_id : "";
  const paymentLinkId =
    typeof body.razorpay_payment_link_id === "string"
      ? body.razorpay_payment_link_id
      : "";
  // Razorpay omits the reference_id key when no reference was set on the link.
  // The signature payload still uses an empty string for that slot.
  const paymentLinkReferenceId =
    typeof body.razorpay_payment_link_reference_id === "string"
      ? body.razorpay_payment_link_reference_id
      : "";
  const paymentLinkStatus =
    typeof body.razorpay_payment_link_status === "string"
      ? body.razorpay_payment_link_status
      : "";
  const signature =
    typeof body.razorpay_signature === "string" ? body.razorpay_signature : "";

  if (!paymentId || !paymentLinkId || !paymentLinkStatus || !signature) {
    return NextResponse.json(
      { error: "Missing Razorpay redirect params" },
      { status: 400 }
    );
  }
  if (paymentLinkStatus !== "paid") {
    return NextResponse.json({ error: "Payment not captured" }, { status: 400 });
  }

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    console.error("[activate-by-email] RAZORPAY_KEY_SECRET is not set.");
    return NextResponse.json({ error: "Server not configured" }, { status: 500 });
  }

  if (
    !razorpaySignatureValid(
      paymentLinkId,
      paymentLinkReferenceId,
      paymentLinkStatus,
      paymentId,
      signature,
      secret
    )
  ) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const token = generateToken(email, tier);

  // Upsert on email so re-running activation (e.g. a refresh) is idempotent.
  const { error } = await getSupabaseAdmin()
    .from("members")
    .upsert(
      {
        email,
        tier,
        payment_method: "razorpay",
        payment_id: paymentId,
        token,
        active: true,
      },
      { onConflict: "email" }
    );

  if (error) {
    console.error("[activate-by-email] Supabase upsert failed:", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  // Email the activation link (also useful for other devices). Non-fatal: the
  // cookie below already unlocks this device, so a mail failure must not fail
  // activation.
  try {
    const sent = await sendWelcomeEmail(email, token);
    if (!sent) {
      console.warn(
        `[activate-by-email] Email skipped (no RESEND_API_KEY). Manual activation ` +
          `for ${email}: ${activationUrl(token)}`
      );
    }
  } catch (e) {
    console.error(
      `[activate-by-email] Welcome email failed for ${email}: ${
        e instanceof Error ? e.message : String(e)
      }. Manual activation: ${activationUrl(token)}`
    );
  }

  // Set the access cookie so this browser is unlocked right away.
  const response = NextResponse.json({ success: true });
  setAuthCookie(response, token);
  return response;
}
