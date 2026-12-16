import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/auth";

/** The session, read once per request and shared by the page, the sidebar badge and the user card. */
export const getSession = cache(async () => auth());

/**
 * Session check for every /admin page, route handler and Server Action (CLAUDE.md rule 6).
 * Without a session it redirects to the login page, so nothing after it runs.
 */
export async function requireAdmin() {
  const session = await getSession();
  if (!session?.user?.email) redirect("/admin/login/");
  return session.user;
}
