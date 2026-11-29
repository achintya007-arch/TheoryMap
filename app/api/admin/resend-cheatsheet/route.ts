// Founder-only: regenerate a cheat-sheet download link for a buyer who lost it.
// Protected by the ADMIN_SECRET header. Looks up a recorded purchase (by payment
// id or email), returns a fresh signed URL, and emails the founder a backup copy.
// Public callers get 401/404 and never a file. Never touches `members`.

import crypto from "crypto";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import {
  createCheatSheetSignedUrl,
  getCheatSheetPdf,
} from "@/lib/cheatsheet";
import { sendCheatSheetEmail } from "@/lib/email";

export const runtime = "nodejs";

function authorized(request: Request): boolean {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) return false;
  const provided = request.headers.get("x-admin-secret") ?? "";
  const a = Buffer.from(secret, "utf8");
  const b = Buffer.from(provided, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: "Admin route not configured" }, { status: 500 });
  }
  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { payment_id?: unknown; email?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const paymentId = typeof body.payment_id === "string" ? body.payment_id.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!paymentId && !email) {
    return NextResponse.json({ error: "Provide payment_id or email" }, { status: 400 });
  }

  // Confirm the purchase exists before issuing anything.
  const admin = getSupabaseAdmin();
  const query = admin.from("purchases").select("payment_id, email").limit(1);
  const { data, error } = paymentId
    ? await query.eq("payment_id", paymentId).maybeSingle()
    : await query.eq("email", email).order("created_at", { ascending: false }).maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Lookup failed" }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "No matching purchase" }, { status: 404 });
  }

  let url: string;
  try {
    url = await createCheatSheetSignedUrl();
  } catch {
    return NextResponse.json({ error: "Could not prepare download" }, { status: 500 });
  }

  // Also email the founder a fresh backup copy (best-effort).
  try {
    const pdf = await getCheatSheetPdf();
    await sendCheatSheetEmail({ buyerEmail: data.email ?? email ?? null, paymentId: data.payment_id, pdf });
  } catch (e) {
    console.error("[admin/resend-cheatsheet] email failed:", e);
  }

  return NextResponse.json({ url, buyer: data.email ?? null, payment_id: data.payment_id });
}
