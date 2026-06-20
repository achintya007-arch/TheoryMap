// Server-side pathfinding for the Connect feature. Runs findPath here so the
// edge dataset (content/edges.json, incl. the paid relationship explanations)
// never ships in a public client bundle. Members only.

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE, verifyToken } from "@/lib/auth";
import { findPath } from "@/lib/data";

export const runtime = "nodejs";

export async function POST(request: Request) {
  // Gate: valid, active member only.
  const cookieStore = await cookies();
  const member = await verifyToken(cookieStore.get(AUTH_COOKIE)?.value);
  if (!member) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { fromSlug?: unknown; toSlug?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const fromSlug = typeof body.fromSlug === "string" ? body.fromSlug : "";
  const toSlug = typeof body.toSlug === "string" ? body.toSlug : "";
  if (!fromSlug || !toSlug) {
    return NextResponse.json({ error: "Missing fromSlug/toSlug" }, { status: 400 });
  }

  const path = findPath(fromSlug, toSlug);

  if (path === null) {
    return NextResponse.json({ kind: "none" });
  }
  if (path.length === 0) {
    return NextResponse.json({ kind: "same" });
  }
  return NextResponse.json({
    kind: "path",
    start: path[0].from.title,
    hops: path.map((h) => ({
      label: h.label,
      explanation: h.explanation,
      toSlug: h.to.slug,
      toTitle: h.to.title,
    })),
  });
}
