// Activation bridge. The Razorpay webhook (/api/verify-payment) runs
// server-to-server and cannot set a cookie in the buyer's browser, so the token
// is delivered via an activation link (emailed to the buyer). Visiting it sets
// the HttpOnly access cookie and redirects to /success.
//
// NOTE: this is the piece that connects "payment captured" to "browser has
// access". It is required for the gating flow to actually work end-to-end.

import { NextResponse, type NextRequest } from "next/server";
import { setAuthCookie, verifyToken } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");

  // Reject anything that isn't a valid token we signed (and an active member).
  if (!(await verifyToken(token))) {
    return NextResponse.redirect(new URL("/founding", request.url));
  }

  const response = NextResponse.redirect(new URL("/success", request.url));
  setAuthCookie(response, token!);
  return response;
}
