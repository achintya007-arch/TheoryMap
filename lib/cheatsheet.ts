// Fretboard Cheat Sheet — a one-off ₹149 digital product, completely separate
// from founding membership. Buying it NEVER writes to `members`, mints a token,
// or grants any gated feature. All state lives in the `purchases` table and the
// private `cheatsheet` Storage bucket.

import { getSupabaseAdmin } from "@/lib/supabase";
import { sendCheatSheetEmail } from "@/lib/email";

export const CHEATSHEET_AMOUNT = 14900; // ₹149 in paise — not a founding tier.
export const CHEATSHEET_PRODUCT = "cheatsheet";
export const CHEATSHEET_BUCKET = "cheatsheet";
export const CHEATSHEET_PATH = "TheoryMap_Fretboard_Cheat_Sheet.pdf";
export const CHEATSHEET_FILENAME = "TheoryMap_Fretboard_Cheat_Sheet.pdf";
// How long a buyer's download link stays valid.
export const SIGNED_URL_TTL = 60 * 60; // 1 hour

// True when a webhook/redirect payment is the cheat sheet (by amount or note).
export function isCheatSheetPayment(
  amount: number | undefined,
  notes?: { product?: string } | null
): boolean {
  return amount === CHEATSHEET_AMOUNT || notes?.product === CHEATSHEET_PRODUCT;
}

// A time-limited signed URL to the private PDF. The bucket is NOT public, so
// this is the only way to reach the file.
export async function createCheatSheetSignedUrl(
  ttl: number = SIGNED_URL_TTL
): Promise<string> {
  const { data, error } = await getSupabaseAdmin()
    .storage.from(CHEATSHEET_BUCKET)
    .createSignedUrl(CHEATSHEET_PATH, ttl, { download: CHEATSHEET_FILENAME });
  if (error || !data) {
    throw new Error(`Could not sign cheat-sheet URL: ${error?.message ?? "unknown"}`);
  }
  return data.signedUrl;
}

// Downloads the PDF bytes (for emailing as an attachment).
export async function getCheatSheetPdf(): Promise<Buffer> {
  const { data, error } = await getSupabaseAdmin()
    .storage.from(CHEATSHEET_BUCKET)
    .download(CHEATSHEET_PATH);
  if (error || !data) {
    throw new Error(`Could not download cheat sheet: ${error?.message ?? "unknown"}`);
  }
  return Buffer.from(await data.arrayBuffer());
}

// Upserts a purchase row (idempotent on payment_id). Never overwrites a stored
// email with null.
export async function recordPurchase(args: {
  paymentId: string;
  email: string | null;
  amount: number;
  downloaded?: boolean;
}): Promise<void> {
  const row: Record<string, unknown> = {
    payment_id: args.paymentId,
    product: CHEATSHEET_PRODUCT,
    amount: args.amount,
  };
  if (args.email) row.email = args.email;
  if (args.downloaded) row.downloaded_at = new Date().toISOString();
  const { error } = await getSupabaseAdmin()
    .from("purchases")
    .upsert(row, { onConflict: "payment_id", ignoreDuplicates: false });
  if (error) throw new Error(`recordPurchase failed: ${error.code ?? error.message}`);
}

// Webhook fulfilment: record the sale and email the founder their backup copy
// exactly once, even if Razorpay retries the webhook. Never touches `members`.
export async function fulfilCheatSheetViaWebhook(args: {
  paymentId: string;
  email: string | null;
  amount: number;
}): Promise<void> {
  const admin = getSupabaseAdmin();
  // Record the purchase (idempotent on payment_id).
  await recordPurchase({ paymentId: args.paymentId, email: args.email, amount: args.amount });

  // Claim the founder email atomically: only the call that flips sent_at from
  // null wins, so a retried webhook won't send twice.
  const { data: claimed } = await admin
    .from("purchases")
    .update({ sent_at: new Date().toISOString() })
    .eq("payment_id", args.paymentId)
    .is("sent_at", null)
    .select("payment_id")
    .maybeSingle();

  if (!claimed) return; // already sent

  try {
    const pdf = await getCheatSheetPdf();
    const sent = await sendCheatSheetEmail({
      buyerEmail: args.email,
      paymentId: args.paymentId,
      pdf,
    });
    if (sent) {
      console.log("[cheatsheet] founder email sent for", args.paymentId);
    } else {
      // Skipped (missing RESEND_API_KEY / FOUNDER_EMAIL) — don't claim we sent
      // it, so sent_at stays truthful and a retry/resend can try again.
      await admin.from("purchases").update({ sent_at: null }).eq("payment_id", args.paymentId);
      console.warn("[cheatsheet] founder email skipped (not configured) for", args.paymentId);
    }
  } catch (e) {
    // Roll back the claim so a later retry can try again.
    await admin.from("purchases").update({ sent_at: null }).eq("payment_id", args.paymentId);
    console.error("[cheatsheet] founder email failed:", e);
  }
}
