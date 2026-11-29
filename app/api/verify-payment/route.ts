// Razorpay webhook handler. Verifies the webhook signature, then on
// payment.captured records the member and mints an access token.
// See ARCHITECTURE-V2 §4 + §7.

import crypto from "crypto";
import { NextResponse } from "next/server";
import { generateToken, type Tier } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { sendWelcomeEmail } from "@/lib/email";
import { isCheatSheetPayment, fulfilCheatSheetViaWebhook } from "@/lib/cheatsheet";

// Node runtime required: uses the crypto module and the Supabase service client.
export const runtime = "nodejs";

// Maps a captured amount (in paise) to a membership tier. Returns null for
// amounts that don't match a known tier.
function tierFromAmount(amountInPaise: number): Tier | null {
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

// Timing-safe comparison of the computed HMAC against the provided signature.
function signatureIsValid(rawBody: string, signature: string, secret: string): boolean {
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(signature, "utf8");
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export async function POST(request: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[verify-payment] RAZORPAY_WEBHOOK_SECRET is not set.");
    return NextResponse.json({ error: "Server not configured" }, { status: 500 });
  }

  // The raw body is required for signature verification — read it as text.
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (!signature || !signatureIsValid(rawBody, signature, webhookSecret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          email?: string;
          amount?: number;
          notes?: { product?: string } | null;
        };
      };
    };
  };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Only act on captured payments; acknowledge everything else with 200 so
  // Razorpay doesn't retry events we intentionally ignore.
  if (event.event !== "payment.captured") {
    return NextResponse.json({ received: true }, { status: 200 });
  }

  const payment = event.payload?.payment?.entity;
  const email = payment?.email;
  const amount = payment?.amount;
  const paymentId = payment?.id;

  // Cheat sheet (₹149 one-off product) is handled entirely separately and must
  // run BEFORE any tier logic: it never mints a token or writes to `members`,
  // so it can never grant founding access. Identified by amount or product note.
  if (typeof amount === "number" && paymentId && isCheatSheetPayment(amount, payment?.notes)) {
    try {
      await fulfilCheatSheetViaWebhook({ paymentId, email: email ?? null, amount });
    } catch (e) {
      console.error("[verify-payment] cheat-sheet fulfilment failed:", e);
    }
    // Acknowledge so Razorpay stops retrying (fulfilment is idempotent anyway).
    return NextResponse.json({ received: true, note: "cheatsheet" }, { status: 200 });
  }

  if (!email || typeof amount !== "number") {
    return NextResponse.json(
      { error: "Missing email or amount in payload" },
      { status: 400 }
    );
  }

  const tier = tierFromAmount(amount);
  if (!tier) {
    console.warn(`[verify-payment] Unrecognized amount: ${amount} paise.`);
    // Acknowledge so Razorpay stops retrying; flag for manual review.
    return NextResponse.json({ received: true, note: "amount not mapped" }, { status: 200 });
  }

  const token = generateToken(email, tier);

  // Upsert on email so a repeated webhook (Razorpay may retry) is idempotent.
  const { data, error } = await getSupabaseAdmin()
    .from("members")
    .upsert(
      {
        email,
        tier,
        payment_method: "razorpay",
        payment_id: paymentId ?? null,
        token,
        active: true,
      },
      { onConflict: "email" }
    )
    .select("id")
    .single();

  if (error) {
    // Unique payment_id violation — this payment already activated an account.
    // Acknowledge so Razorpay stops retrying.
    if (error.code === "23505") {
      return NextResponse.json({ received: true, note: "already used" }, { status: 200 });
    }
    console.error("[verify-payment] Supabase upsert failed:", error.code);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  // Welcome email (non-fatal — the member is already recorded).
  try {
    await sendWelcomeEmail(email, token);
  } catch {
    // Swallow; access can be re-sent manually from the Supabase row if needed.
  }

  console.log("Member activated:", data.id);

  return NextResponse.json({ received: true }, { status: 200 });
}
