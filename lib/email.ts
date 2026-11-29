// Transactional email via Resend. Used by the payment webhook to send the
// welcome / activation email. Kept separate so access can also be re-sent
// manually (see ARCHITECTURE-V2 Phase 4, Step 12).

import { Resend } from "resend";

// Production origin — the activation link must point at the live site so the
// cookie is set on the right domain.
const SITE_URL = "https://theorymap.vercel.app";

// Sender. Resend requires either a verified domain or its shared test sender
// (onboarding@resend.dev, which only delivers to the account owner's address).
// Override with RESEND_FROM once a domain is verified in Resend.
const DEFAULT_FROM = "TheoryMap <onboarding@resend.dev>";
const FROM = process.env.RESEND_FROM || DEFAULT_FROM;
// True when we're sending from Resend's shared sandbox sender — in this mode
// Resend rejects the entire batch if ANY recipient isn't the account owner.
const IS_TEST_SENDER = FROM === DEFAULT_FROM;

export const WELCOME_SUBJECT = "You're in. Welcome to TheoryMap.";

export function activationUrl(token: string): string {
  return `${SITE_URL}/api/activate?token=${encodeURIComponent(token)}`;
}

// Sends the welcome email. Throws if the send fails so the caller can decide how
// to handle it; returns false (without throwing) if no API key is configured.
export async function sendWelcomeEmail(to: string, token: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("[email] RESEND_API_KEY not set — skipping welcome email.");
    return false;
  }

  const link = activationUrl(token);
  const resend = new Resend(apiKey);

  // Receipt / welcome copy (founding-member framing). No literal receipt text
  // existed in MONETIZATION-TODO.md, so this is original copy — edit freely.
  const text = [
    "You're in. Welcome to TheoryMap.",
    "",
    "Thank you for becoming a Founding Member. Your support is what keeps",
    "TheoryMap growing — and your founding status (and price) is locked in for",
    "life.",
    "",
    "Click the link below once on any device to unlock full access there — the",
    "complete relationship map on every concept, the Connect tool, and every",
    "roadmap:",
    "",
    link,
    "",
    "Keep this email. If you switch devices or clear your cookies, open the same",
    "link again to restore access. Lost it? Just reply to this email.",
    "",
    "— TheoryMap",
    "https://theorymap.vercel.app",
  ].join("\n");

  const html = `
    <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#211A14;">
      <h1 style="font-size:22px;margin:0 0 16px;">You're in. Welcome to TheoryMap.</h1>
      <p>Thank you for becoming a <strong>Founding Member</strong>. Your support is
        what keeps TheoryMap growing — and your founding status (and price) is
        locked in for life.</p>
      <p>Click the button below once on any device to unlock full access there —
        the complete relationship map on every concept, the Connect tool, and
        every roadmap:</p>
      <p style="margin:24px 0;">
        <a href="${link}"
           style="background:#C47A2C;color:#15110D;text-decoration:none;
                  padding:12px 20px;border-radius:6px;font-family:Arial,sans-serif;
                  font-weight:bold;display:inline-block;">
          Activate my access
        </a>
      </p>
      <p style="font-size:13px;color:#6f6a61;">Or paste this link into your browser:<br>
        <a href="${link}">${link}</a></p>
      <p style="font-size:13px;color:#6f6a61;">Keep this email. If you switch devices
        or clear your cookies, open the same link again to restore access. Lost it?
        Just reply to this email.</p>
      <p style="font-size:13px;color:#6f6a61;">— TheoryMap ·
        <a href="https://theorymap.vercel.app">theorymap.vercel.app</a></p>
    </div>`;

  // Recipients depend on whether we have a verified domain:
  //  - Verified (RESEND_FROM set): send to the buyer, CC the founder.
  //  - Test sandbox (default): Resend rejects any recipient that isn't the
  //    account owner, so we send ONLY to the founder. The founder then
  //    forwards the activation link to the buyer manually until a domain is
  //    verified. The buyer is still unlocked on this device via the cookie.
  const founder = process.env.FOUNDER_EMAIL;
  let recipients: string[];
  if (IS_TEST_SENDER) {
    if (!founder) {
      console.warn(
        "[email] In test-sender mode with no FOUNDER_EMAIL — cannot send. " +
          `Manual activation for ${to}: ${link}`
      );
      return false;
    }
    recipients = [founder];
  } else {
    recipients = founder && founder !== to ? [to, founder] : [to];
  }

  const { error } = await resend.emails.send({
    from: FROM,
    to: recipients,
    subject: WELCOME_SUBJECT,
    text,
    html,
  });

  if (error) {
    throw new Error(`Resend send failed: ${error.message ?? String(error)}`);
  }
  return true;
}

// Cheat-sheet (₹149 product) email. Delivery of the PDF to buyers is primarily
// the on-page download link; this email is the FOUNDER's backup copy + sale
// notice (with the PDF attached) so it can be forwarded manually until a domain
// is verified in Resend. In sandbox mode Resend only delivers to the account
// owner, so this always sends to FOUNDER_EMAIL. Returns false if it can't send.
export async function sendCheatSheetEmail(args: {
  buyerEmail: string | null;
  paymentId: string;
  pdf: Buffer;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const founder = process.env.FOUNDER_EMAIL;
  if (!apiKey) {
    console.warn("[email] RESEND_API_KEY not set — skipping cheat-sheet email.");
    return false;
  }
  if (!founder) {
    console.warn("[email] FOUNDER_EMAIL not set — skipping cheat-sheet email.");
    return false;
  }

  const resend = new Resend(apiKey);
  const buyer = args.buyerEmail || "(not captured)";
  const text = [
    "Fretboard Cheat Sheet — sale.",
    "",
    `Buyer email: ${buyer}`,
    `Payment ID: ${args.paymentId}`,
    "",
    "The buyer gets the PDF from the on-page download link after paying. This",
    "is your backup copy — forward it to the buyer if they ask (they'll email",
    "you their payment ID). The PDF is attached.",
    "",
    "— TheoryMap",
  ].join("\n");

  const { error } = await resend.emails.send({
    from: FROM,
    to: [founder],
    subject: `Fretboard Cheat Sheet sold — ${args.paymentId}`,
    text,
    attachments: [
      { filename: "TheoryMap_Fretboard_Cheat_Sheet.pdf", content: args.pdf },
    ],
  });

  if (error) {
    throw new Error(`Resend cheat-sheet send failed: ${error.message ?? String(error)}`);
  }
  return true;
}
