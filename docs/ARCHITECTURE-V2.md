# TheoryMap — Product & Technical Architecture v2.0

> This document supersedes MONETIZATION-TODO.md.
> It is the single source of truth for what we are building, how it is structured,
> and what the payment flow looks like. Read this before touching any code.

---

## 1. The Model (settled)

TheoryMap uses **feature-depth gating**, not concept gating.

```
FREE                          PAID (Founding Member)
────────────────────          ──────────────────────────
All concept pages             Full relationship map
  · Definition                Connect any two concepts
  · Formula / spelling        All roadmaps
  · Sound character           Future: audio playback
  · 2–3 teaser relationships  Future: interactive fretboard
  · "Sign in to see more"     Future: saved progress / map
                              Future: exports
                              Founding Member recognition
```

### Why this model works
- Free users get real, immediate value → they share it
- The paywall hits at maximum curiosity ("I want to see ALL the connections")
- The product demonstrates itself before asking for money
- No concept is hidden — the depth is what's paid

---

## 2. User Types

```
ANONYMOUS                 FREE ACCOUNT           PAID MEMBER
─────────────             ────────────           ───────────
Browse all concepts       Same as anonymous      Full relationship depth
See basic info            (future tier)          Connect feature (full)
2–3 relationships shown                          All roadmaps
Teaser: "X more                                  Future premium features
 relationships hidden"                           Founding Member badge
CTA to sign up / pay                             Concept request access
```

> Note: No "free account" tier in v1. It is Anonymous → Paid only.
> Free account tier can be added later as a conversion step.

---

## 3. Page Architecture

```
theorymap.vercel.app/
│
├── /                          Homepage — search + core concepts (FREE)
│
├── /concept/[slug]            Concept page — gated depth (FREE shell / PAID full)
│   ├── Definition             FREE
│   ├── Formula + spelling     FREE
│   ├── Sound character        FREE
│   ├── Why it matters         FREE
│   ├── Misconception          FREE
│   ├── Guitar application     FREE
│   ├── 2–3 relationships      FREE (teaser — highest-value ones shown)
│   └── Full relationship map  PAID (blurred / locked with CTA)
│
├── /connect                   Connect two concepts (PAID only)
│   └── Locked page with       Preview of what it does + CTA to pay
│       feature preview
│
├── /roadmaps                  Roadmaps index (PAID only)
│   └── Locked with preview
│
├── /founding                  Sales page — replaces Gumroad as primary
│   ├── Full sales copy
│   ├── Three pricing tiers
│   └── Razorpay payment links (₹ + UPI)
│
├── /success                   Post-payment confirmation page
│   ├── "You're in" message
│   ├── Access instructions
│   └── What to do next
│
└── /api/
    ├── /verify-payment        Razorpay webhook handler
    └── /check-access          Validate member status
```

---

## 4. Payment Flow

### Primary: Razorpay (India — ₹ + UPI)
### Secondary: Gumroad (International — USD)

```
USER JOURNEY — INDIAN BUYER
────────────────────────────

1. Lands on /concept/[slug]
2. Sees free content
3. Hits locked section → CTA: "Unlock full access"
4. Clicks → /founding page
5. Chooses tier (₹299 / ₹499 / ₹999)
6. Clicks "Buy with UPI / Card"
7. Razorpay checkout opens (native ₹, UPI, cards, net banking)
8. Payment completes
9. Razorpay webhook fires → /api/verify-payment
10. Server validates + stores member record
11. User redirected to /success
12. Access token / session set
13. User returns to site — full access unlocked


USER JOURNEY — INTERNATIONAL BUYER
────────────────────────────────────

1. Same steps 1–4
2. Clicks "Pay in USD" on /founding page
3. Gumroad checkout (existing page)
4. Payment completes
5. Manual access grant (v1) → automated later
6. Email receipt from Gumroad
```

### Payment flow diagram

```
/concept/[slug]
      │
      │ (hits paywall)
      ▼
  /founding ──────────────────────────────────────┐
      │                                            │
      │ Indian buyer                               │ International
      ▼                                            ▼
Razorpay Checkout                           Gumroad Checkout
  ₹299 / ₹499 / ₹999                        $3.50 / $6 / $12
  UPI / Card / Net banking                   Card only
      │                                            │
      ▼                                            │
/api/verify-payment ◄───────────────────────────── │ (manual v1)
      │
      ▼
  DB: members table
  { email, tier, paid_at, payment_id }
      │
      ▼
  Set auth cookie / token
      │
      ▼
  /success → back to full site
```

---

## 5. Auth Architecture

**No full auth system in v1.** Too complex, too slow to build.

### v1 — Token-based (simple, ship fast)

```
1. Payment completes
2. Server generates a signed token: JWT { email, tier, exp: never }
3. Token stored in:
   - HttpOnly cookie (auto-sent with every request)
   - localStorage backup
4. On every concept page load:
   - Check cookie for valid token
   - If valid → show full content
   - If not → show free tier + paywall
```

**No login page needed.** Token is set once at payment, persists forever.
If user clears cookies → they email you → you re-send the token link.
This is acceptable for the first 30-50 members. Build proper auth later.

### v2 — Clerk or Supabase Auth (when you have 50+ members)
- Email/password or magic link login
- Member dashboard
- Saved progress
- Proper session management

---

## 6. Database (v1 — minimal)

**Use Supabase** (free tier, Postgres, instant setup, works with Next.js).

### Schema

```sql
-- members table
CREATE TABLE members (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT UNIQUE NOT NULL,
  tier            TEXT NOT NULL, -- '299' | '499' | '999'
  payment_method  TEXT NOT NULL, -- 'razorpay' | 'gumroad'
  payment_id      TEXT,          -- Razorpay payment_id or Gumroad order_id
  token           TEXT UNIQUE,   -- the access token we generate
  created_at      TIMESTAMPTZ DEFAULT now(),
  active          BOOLEAN DEFAULT true
);

-- concept_requests table (for paid members)
CREATE TABLE concept_requests (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id   UUID REFERENCES members(id),
  concept     TEXT NOT NULL,
  status      TEXT DEFAULT 'pending', -- pending | building | done
  created_at  TIMESTAMPTZ DEFAULT now()
);
```

---

## 7. Razorpay Setup

### Three payment links to create in Razorpay dashboard

```
Link 1: ₹299
  Description: TheoryMap Founding Member — Full access, lifetime.
               Your name on the site. Locked-in lowest price.
  
Link 2: ₹499
  Description: TheoryMap Founding Member — Full access + 3 concept
               requests + 1 theory clarity call with the founder.
  
Link 3: ₹999
  Description: TheoryMap Founding Member — Full access + unlimited
               requests + 3 clarity calls + direct WhatsApp access.
               (5 slots only)
```

### Webhook
- Set Razorpay webhook URL to: `https://theorymap.vercel.app/api/verify-payment`
- Events to listen: `payment.captured`
- On capture: insert member record + generate token + send welcome email

---

## 8. The /founding Page

Replaces Gumroad as the primary sales surface for Indian buyers.

### Sections (in order)
1. Hero — headline + subheadline
2. Product preview — what free users see vs. what paid users see
3. The problem — fragmentation of theory learning
4. Three pricing tiers — with Razorpay buttons
5. FAQ — including "why pay if the basic version is free?"
6. International buyers — link to Gumroad
7. Footer — theorymap.vercel.app

### Pricing display
```
┌─────────────────────────────────────────────────────┐
│  ₹299          ₹499 ★ Best value      ₹999          │
│  Founding      Founding               Founding       │
│  Member        Member                 Member         │
│                                                      │
│  Full access   Full access            Full access    │
│  Name on site  + 3 requests           + unlimited    │
│                + 1 call               + 3 calls      │
│                                       + WhatsApp     │
│                                       (5 slots)      │
│  [Pay ₹299]    [Pay ₹499]             [Pay ₹999]    │
└─────────────────────────────────────────────────────┘
         │               │                    │
    Razorpay        Razorpay             Razorpay
    link #1         link #2              link #3
```

---

## 9. Concept Page — Gating Logic

### What free users see

```
┌──────────────────────────────────────────┐
│  Dorian Mode                             │
│  ─────────────────────────────────────  │
│  A minor-sounding scale with one bright  │
│  twist — a natural 6th.                  │
│                                          │
│  Formula: 1 2 b3 4 5 6 b7               │
│  Spelling: A B C D E F# G               │
│  Sound: Minor but cool, funky, hopeful   │
│                                          │
│  How it connects:                        │
│  ✓ Derived from → Major Scale            │
│    [explanation shown]                   │
│  ✓ Contrasts with → Natural Minor        │
│    [explanation shown]                   │
│  ✓ Applied in → Improvisation            │
│    [explanation shown]                   │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │  🔒 4 more relationships hidden    │  │
│  │                                    │  │
│  │  See how Dorian connects to:       │  │
│  │  · Modes · Mixolydian · Chord      │  │
│  │    Tones · Modal Interchange       │  │
│  │                                    │  │
│  │  [Unlock full access — ₹299]       │  │
│  └────────────────────────────────────┘  │
└──────────────────────────────────────────┘
```

### Rules for which 2–3 relationships show free
- Always show the most important PARENT / BUILT_FROM relationship
- Always show CONTRASTS_WITH (the misconception-prevention edge)
- Show one APPLIED_IN (the "so what" edge)
- Everything else → locked

---

## 10. Build Order

Do not skip steps. Do not build step 3 before step 2 is working.

```
PHASE 1 — Foundation (Week 1)
├── Step 1: Razorpay account + KYC + 3 payment links created
├── Step 2: Supabase project created + members table created
├── Step 3: /api/verify-payment webhook (insert member on payment)
├── Step 4: Token generation + HttpOnly cookie on payment success
└── Step 5: /success page

PHASE 2 — Gating (Week 1–2)
├── Step 6: Concept page reads cookie → shows full or partial
├── Step 7: Paywall UI component (the locked section + CTA)
└── Step 8: /connect and /roadmaps gated (redirect to /founding)

PHASE 3 — Sales page (Week 2)
├── Step 9: /founding page with full copy + 3 Razorpay buttons
└── Step 10: Gumroad link on /founding for international buyers

PHASE 4 — Polish (Week 2–3)
├── Step 11: Welcome email on payment (Resend or Nodemailer)
├── Step 12: Manual token resend flow (for lost access)
└── Step 13: Update CLAUDE.md with new architecture
```

---

## 11. Environment Variables Needed

```bash
# Razorpay
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Auth
JWT_SECRET=                    # random 32-char string, generate once

# Email (add later)
RESEND_API_KEY=
```

---

## 12. What NOT to Build in v1

- Full login / logout UI
- Member dashboard
- Subscription / recurring billing
- Stripe integration
- Mobile app
- Admin panel (use Supabase dashboard directly)
- Email sequences / drip campaigns
- Referral system
- Discount codes

---

## 13. Hard Rules (updated)

1. **Free content stays genuinely free.** Every concept page has real,
   useful free content. The paywall hits at depth, not at the door.

2. **Razorpay is primary for India. Gumroad is secondary for international.**
   Never send an Indian buyer to a USD checkout as the primary option.

3. **No auth system until 50+ paying members.** Token-in-cookie is enough.
   Build proper login when you actually need it.

4. **Build order is non-negotiable.** Payment must work before gating is built.
   Gating must work before the sales page is built. No skipping.

5. **The /founding page is the source of truth for pricing.**
   Gumroad copy must match it. If prices change, update both.

---

## 14. Success Metrics

```
Week 1:  Razorpay live + first ₹ payment processed (even a test)
Week 2:  Gating live + /founding page live
Week 3:  First real paying customer via Razorpay
Month 1: 10 paying members
Month 2: 30 paying members → raise prices
```
