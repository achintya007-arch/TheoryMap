import { permanentRedirect } from "next/navigation";

// /founding moved to /pricing. 308 permanent redirect so old links (Instagram,
// DMs) keep working. The FoundingCheckout component still lives in this folder
// (imported by /pricing) so the payment plumbing is unchanged.
export default function FoundingRedirect() {
  permanentRedirect("/pricing");
}
