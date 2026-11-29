// Activates a founding membership from the post-checkout /success page.
//
// Defense in depth (one real payment => exactly one account):
//  1. Verify the Razorpay redirect HMAC signature (proves the params are real).
//  2. Fetch the payment from Razorpay and require status === "captured".
//  3. Derive the tier from the ACTUAL amount paid (never trust the request).
//  4. payment_id is UNIQUE in the DB — a replayed payment is rejected (409).

import crypto from "crypto";
import { NextResponse } from "next/server";
import { generateToken, setAuthCookie, type Tier } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { sendWelcomeEmail } from "@/lib/email";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Derives the tier from the amount captured (in paise). ₹1 (100) maps to no tier
// so a ₹1 payment can never grant founding access.
function amountToTier(amountInPaise: number): Tier | null {
  switch (amountInPaise) {
    // ₹1 (100 paise) deliberately maps to NO tier: test-mode payments are free,
    // so founding access is never granted for a ₹1 payment in any environment.
    case 29900:
      return "299";
    case 49900:
      return "499";
    case 99900:
      return "999";
    default:
      return null;
  }
}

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
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(signature, "utf8");
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

// Fetches a payment from Razorpay to independently confirm status + amount.
async function fetchRazorpayPayment(
  paymentId: string
): Promise<{ status: string; amount: number } | null> {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) throw new Error("Razorpay keys not set");
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const res = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
    { headers: { Authorization: `Basic ${auth}` } }
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { status?: string; amount?: number };
  if (typeof data.status !== "string" || typeof data.amount !== "number") return null;
  return { status: data.status, amount: data.amount };
}

export async function POST(request: Request) {
  let body: {
    email?: unknown;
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
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const paymentId =
    typeof body.razorpay_payment_id === "string" ? body.razorpay_payment_id : "";
  const paymentLinkId =
    typeof body.razorpay_payment_link_id === "string"
      ? body.razorpay_payment_link_id
      : "";
  // Razorpay omits the reference_id key when no reference was set; the signature
  // payload still uses an empty string for that slot.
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

  // (1) Verify the redirect signature.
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

  // (2) Independently confirm the payment with Razorpay and (3) derive the tier
  // from the real captured amount — never from the request body.
  let payment: { status: string; amount: number } | null;
  try {
    payment = await fetchRazorpayPayment(paymentId);
  } catch {
    return NextResponse.json({ error: "Server not configured" }, { status: 500 });
  }
  if (!payment) {
    return NextResponse.json({ error: "Could not verify payment" }, { status: 400 });
  }
  if (payment.status !== "captured") {
    return NextResponse.json({ error: "Payment not captured" }, { status: 400 });
  }
  const tier = amountToTier(payment.amount);
  if (!tier) {
    return NextResponse.json({ error: "Unrecognized amount" }, { status: 400 });
  }

  const token = generateToken(email, tier);

  // (4) Upsert on email; payment_id is UNIQUE, so a replayed payment with a new
  // email raises a unique violation (23505) and is rejected — one payment, one
  // account.
  const { data, error } = await getSupabaseAdmin()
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
    )
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "This payment has already been used." },
        { status: 409 }
      );
    }
    console.error("[activate-by-email] Supabase upsert failed:", error.code);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const memberId = data.id;

  // Email the activation link (also useful for other devices). Non-fatal: the
  // cookie below already unlocks this device, so a mail failure must not fail
  // activation.
  try {
    await sendWelcomeEmail(email, token);
  } catch {
    // Swallow — member is recorded; activation also works via the cookie below.
    // The link can be re-sent manually from the Supabase row if needed.
  }

  console.log("Member activated:", memberId);

  // Set the access cookie so this browser is unlocked right away.
  const response = NextResponse.json({ success: true });
  setAuthCookie(response, token);
  return response;
}
