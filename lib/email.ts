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
const FROM = process.env.RESEND_FROM || "TheoryMap <onboarding@resend.dev>";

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

  // Send to the buyer, and copy the founder (so they get the activation link
  // too — useful for manual follow-up / records). De-duped if they match.
  const founder = process.env.FOUNDER_EMAIL;
  const recipients = founder && founder !== to ? [to, founder] : [to];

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
