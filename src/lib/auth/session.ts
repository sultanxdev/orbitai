import { headers } from "next/headers";
import { auth } from "./auth";
import { isEmailAllowedForSession } from "./allowlist";

export async function getServerSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) return null;
  if (!isEmailAllowedForSession(session.user.email)) {
    return null;
  }
  return session;
}
