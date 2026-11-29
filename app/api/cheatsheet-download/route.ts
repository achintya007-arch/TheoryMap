// Issues a time-limited signed download URL for the Fretboard Cheat Sheet, but
// ONLY after verifying a real, captured ₹149 payment. The PDF lives in a private
// Supabase bucket, so without a valid signature this endpoint is the only way to
// reach it — and it refuses anything that isn't a genuine cheat-sheet payment.
//
// This NEVER grants founding access: no token, no `members` write, no cookie.

import { NextResponse } from "next/server";
import { redirectSignatureValid, fetchRazorpayPayment } from "@/lib/razorpay";
import {
  CHEATSHEET_AMOUNT,
  createCheatSheetSignedUrl,
  recordPurchase,
} from "@/lib/cheatsheet";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const paymentId = str(body.razorpay_payment_id);
  const paymentLinkId = str(body.razorpay_payment_link_id);
  const paymentLinkReferenceId = str(body.razorpay_payment_link_reference_id);
  const paymentLinkStatus = str(body.razorpay_payment_link_status);
  const signature = str(body.razorpay_signature);
  const emailRaw = str(body.email).trim();
  const email = EMAIL_RE.test(emailRaw) ? emailRaw : null;

  if (!paymentId || !paymentLinkId || !paymentLinkStatus || !signature) {
    return NextResponse.json({ error: "Missing Razorpay redirect params" }, { status: 400 });
  }
  if (paymentLinkStatus !== "paid") {
    return NextResponse.json({ error: "Payment not completed" }, { status: 400 });
  }

  // (1) Verify the redirect signature — proves the params are genuinely Razorpay's.
  let sigOk: boolean;
  try {
    sigOk = redirectSignatureValid({
      paymentLinkId,
      paymentLinkReferenceId,
      paymentLinkStatus,
      paymentId,
      signature,
    });
  } catch {
    return NextResponse.json({ error: "Server not configured" }, { status: 500 });
  }
  if (!sigOk) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // (2) Independently confirm the payment is captured and is the ₹149 product.
  let payment: { status: string; amount: number; email: string | null } | null;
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
  if (payment.amount !== CHEATSHEET_AMOUNT) {
    // A non-₹149 payment must never yield the cheat sheet.
    return NextResponse.json({ error: "Not a cheat-sheet payment" }, { status: 400 });
  }

  // (3) Record the purchase (so the founder can resend) and issue the link.
  try {
    await recordPurchase({
      paymentId,
      email: email ?? payment.email,
      amount: payment.amount,
      downloaded: true,
    });
  } catch (e) {
    // Non-fatal: the buyer should still get their file.
    console.error("[cheatsheet-download] recordPurchase failed:", e);
  }

  let url: string;
  try {
    url = await createCheatSheetSignedUrl();
  } catch (e) {
    console.error("[cheatsheet-download] sign failed:", e);
    return NextResponse.json({ error: "Could not prepare download" }, { status: 500 });
  }

  return NextResponse.json({ url });
}
