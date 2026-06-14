// Token-based access (v1). A signed JWT is the member's access credential; it is
// stored in an HttpOnly cookie named 'tm_access'. No login page — the token is
// minted once at payment and persists. See ARCHITECTURE-V2 §5.

import jwt from "jsonwebtoken";
import type { NextRequest, NextResponse } from "next/server";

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

// Returns the decoded payload, or null if the token is missing/invalid.
export function verifyToken(token: string | undefined | null): TokenPayload | null {
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, getSecret());
    if (typeof decoded === "string") return null;
    const email = decoded.email;
    const tier = decoded.tier;
    if (typeof email !== "string" || typeof tier !== "string") return null;
    return { email, tier };
  } catch {
    return null;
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
