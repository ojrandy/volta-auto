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

/** Orders that need an action: new ones and receipts waiting for a check. */
export async function OrdersBadge() {
  const session = await getSession();
  if (!session?.user) return null;
  const n = await db.order.count({ where: { status: { in: ["NEW", "PROOF_SUBMITTED"] } } }).catch(() => 0);
  if (!n) return null;
  return <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground tabular-nums">{n > 99 ? "99+" : n}</span>;
}

/** "Howdy" and sign-out, right end of the top bar. */
export async function UserCard() {
  const session = await getSession();
  const email = session?.user?.email ?? "";
  const name = email.split("@")[0] || "admin";
  return (
    <div className="flex items-center gap-2">
      <span className="hidden max-w-40 truncate text-[13px] md:block">Howdy, {name}</span>
      <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold uppercase">{name.charAt(0)}</span>
      <form action={logout}>
        <button type="submit" aria-label="Sign out" title="Sign out" className="grid size-9 place-items-center rounded text-admin-nav-muted outline-none hover:bg-admin-nav-hover hover:text-admin-nav-ink focus-visible:ring-2 focus-visible:ring-ring">
          <LogOut className="size-4" />
        </button>
      </form>
    </div>
  );
}
