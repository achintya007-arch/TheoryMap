import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE, verifyToken } from "@/lib/auth";
import ConnectClient from "./ConnectClient";

// Connect is a paid feature. Anonymous visitors are redirected to /founding;
// members get the interactive client UI. See ARCHITECTURE-V2 §3.
export default async function ConnectPage() {
  const cookieStore = await cookies();
  const isMember = verifyToken(cookieStore.get(AUTH_COOKIE)?.value) !== null;
  if (!isMember) redirect("/founding");

  return <ConnectClient />;
}
