// Razorpay helpers for the cheat-sheet (one-off product) flow. Kept separate
// from the founding activation code so that flow is never touched.

import crypto from "crypto";

// Verifies a Razorpay Payment Link redirect signature:
//   HMAC-SHA256("{link_id}|{link_reference_id}|{link_status}|{payment_id}")
// keyed with RAZORPAY_KEY_SECRET, hex-encoded. Timing-safe.
export function redirectSignatureValid(args: {
  paymentLinkId: string;
  paymentLinkReferenceId: string;
  paymentLinkStatus: string;
  paymentId: string;
  signature: string;
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) throw new Error("RAZORPAY_KEY_SECRET not set");
  const payload = `${args.paymentLinkId}|${args.paymentLinkReferenceId}|${args.paymentLinkStatus}|${args.paymentId}`;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(args.signature, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Independently confirms a payment with Razorpay. Returns null on any failure.
export async function fetchRazorpayPayment(
  paymentId: string
): Promise<{ status: string; amount: number; email: string | null } | null> {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) throw new Error("Razorpay keys not set");
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const res = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
    { headers: { Authorization: `Basic ${auth}` } }
  );
  if (!res.ok) return null;
  const data = (await res.json()) as {
    status?: string;
    amount?: number;
    email?: string | null;
  };
  if (typeof data.status !== "string" || typeof data.amount !== "number") return null;
  return { status: data.status, amount: data.amount, email: data.email ?? null };
}
