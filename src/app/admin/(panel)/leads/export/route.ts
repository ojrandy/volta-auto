import { db } from "@/lib/db";
import { leadFilters } from "@/lib/leads-query";
import { requireAdmin } from "@/server/admin";

const MAX_ROWS = 5000;

/** A cell that starts with = + - @ would run as a formula in Excel; prefix it so it stays text. */
const cell = (v: unknown) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  await requireAdmin();
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const { where } = leadFilters(sp);
  const rows = await db.submission.findMany({ where, orderBy: { createdAt: "desc" }, take: MAX_ROWS });
  const head = ["Received (UTC)", "Type", "Status", "Name", "Email", "Phone", "Notification sent", "Note", "Details"];
  const lines = rows.map((r) => {
    const details = Object.entries((r.payload ?? {}) as Record<string, unknown>)
      .filter(([k, v]) => v !== "" && v != null && !["firstName", "lastName", "email", "phone"].includes(k))
      .map(([k, v]) => `${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`)
      .join(" | ");
    return [r.createdAt.toISOString(), r.type, r.status, r.name, r.email, r.phone, r.emailSent ? "yes" : "no", r.note, details].map(cell).join(",");
  });
  return new Response(`\uFEFF${[head.map(cell).join(","), ...lines].join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
