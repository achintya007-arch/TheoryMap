import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE, verifyToken } from "@/lib/auth";
import { getAllNodes } from "@/lib/data";
import ConnectClient from "./ConnectClient";

// Connect is a paid feature. Anonymous visitors are redirected to /founding;
// members get the interactive client UI. The node list (slug + title only) is
// passed as a prop so the client never imports lib/data — keeping edge data out
// of the public bundle (see /api/connect for the server-side pathfinding).
export default async function ConnectPage() {
  const cookieStore = await cookies();
  const isMember = (await verifyToken(cookieStore.get(AUTH_COOKIE)?.value)) !== null;
  if (!isMember) redirect("/pricing?from=connect");

  const nodes = getAllNodes()
    .map((n) => ({ slug: n.slug, title: n.title }))
    .sort((a, b) => a.title.localeCompare(b.title));

  return <ConnectClient nodes={nodes} />;
}
