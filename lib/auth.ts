// Token-based access (v1). A signed JWT is the member's access credential; it is
// stored in an HttpOnly cookie named 'tm_access'. No login page — the token is
// minted once at payment and persists. See ARCHITECTURE-V2 §5.

import jwt from "jsonwebtoken";
import type { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "./supabase";

export const AUTH_COOKIE = "tm_access";

export type Tier = "299" | "499" | "999";

export interface TokenPayload {
  email: string;
  tier: string;
}

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set.");
  return secret;
}

// Signs a token with no expiry (exp: never, per v1 architecture). Access is
// revoked by deactivating the member record / rotating the secret, not by exp.
export function generateToken(email: string, tier: string): string {
  return jwt.sign({ email, tier }, getSecret());
}

// Verifies the JWT signature, then confirms the member is still active in the
// database. Returns the payload, or null if the token is missing/invalid OR the
// member has been deactivated (set members.active = false to revoke access).
// Async because of the DB check — all callers must await.
export async function verifyToken(
  token: string | undefined | null
): Promise<TokenPayload | null> {
  if (!token) return null;

  let email: string;
  let tier: string;
  try {
    const decoded = jwt.verify(token, getSecret(), { algorithms: ["HS256"] });
    if (typeof decoded === "string") return null;
    if (typeof decoded.email !== "string" || typeof decoded.tier !== "string") {
      return null;
    }
    email = decoded.email;
    tier = decoded.tier;
  } catch {
    return null;
  }

  // Revocation check: the member row must exist and be active. Fail closed on
  // any DB error so a transient issue can't silently grant access.
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("members")
      .select("active")
      .eq("email", email)
      .maybeSingle();
    if (error || !data || data.active !== true) return null;
  } catch {
    return null;
  }

  return { email, tier };
}

// Lightweight signature-only check (no DB) for cosmetic UI like the nav lock
// state. The real gating still uses verifyToken (which also checks the DB).
export function hasValidToken(token: string | undefined | null): boolean {
  if (!token) return false;
  try {
    const decoded = jwt.verify(token, getSecret(), { algorithms: ["HS256"] });
    return typeof decoded !== "string" && typeof decoded.email === "string";
  } catch {
    return false;
  }
}

// Sets the HttpOnly access cookie on a route-handler response. The cookie is
// long-lived; the token itself carries no expiry.
export function setAuthCookie(response: NextResponse, token: string): void {
  response.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365 * 10, // ~10 years
  });
}

// Reads the access cookie value from an incoming request (route handlers).
// Server components/pages should use cookies() from next/headers instead.
export function getAuthCookie(request: NextRequest): string | undefined {
  return request.cookies.get(AUTH_COOKIE)?.value;
}
