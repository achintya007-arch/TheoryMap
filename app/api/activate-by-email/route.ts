// Activates a founding membership from the post-checkout /success page. Given an
// email + tier, mints a token, records the member, emails the activation link,
// and sets the tm_access cookie on the response so the buyer is unlocked
// immediately on this device.
//
// NOTE: this endpoint trusts the caller — it does NOT verify that a payment
// actually occurred (the Razorpay redirect carries no proof here). See the note
// returned to the user; harden with Razorpay redirect-signature verification if
// abuse appears.

import { NextResponse } from "next/server";
import { generateToken, setAuthCookie, type Tier } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { activationUrl, sendWelcomeEmail } from "@/lib/email";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIERS: Tier[] = ["299", "499", "999"];

export async function POST(request: Request) {
  let body: { email?: unknown; tier?: unknown };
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

  const token = generateToken(email, tier);

  // Upsert on email so re-running activation (e.g. a refresh) is idempotent.
  const { error } = await getSupabaseAdmin()
    .from("members")
    .upsert(
      {
        email,
        tier,
        payment_method: "razorpay",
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
