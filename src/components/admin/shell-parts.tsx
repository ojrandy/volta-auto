import { LogOut } from "lucide-react";
import { db } from "@/lib/db";
import { getSession } from "@/server/admin";
import { logout } from "@/server/actions/admin/auth";

/**
 * Count of NEW leads next to "Leads" in the sidebar. The layout streams it independently of the page,
 * so it checks the session itself.
 */
export async function NewLeadsBadge() {
  const session = await getSession();
  if (!session?.user) return null;
  const n = await db.submission.count({ where: { status: "NEW" } }).catch(() => 0);
  if (!n) return null;
  return <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground tabular-nums">{n > 99 ? "99+" : n}</span>;
}

/** Signed-in user and sign-out, bottom of the sidebar. */
export async function UserCard() {
  const session = await getSession();
  const email = session?.user?.email ?? "";
  return (
    <div className="flex items-center gap-3 rounded-lg px-2 py-1.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-admin-nav-hover text-sm font-semibold text-admin-nav-ink uppercase">{email.charAt(0) || "A"}</span>
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-sm font-medium text-admin-nav-ink">{email || "Administrator"}</p>
        <p className="text-[11px] text-admin-nav-muted">Administrator</p>
      </div>
      <form action={logout}>
        <button type="submit" aria-label="Sign out" title="Sign out" className="grid size-8 place-items-center rounded-lg text-admin-nav-muted outline-none hover:bg-admin-nav-hover hover:text-admin-nav-ink focus-visible:ring-2 focus-visible:ring-ring">
          <LogOut className="size-4" />
        </button>
      </form>
    </div>
  );
}
