import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { leadFilterSchema } from "@/lib/validators";

/** Query-string filters shared by the Leads table and the CSV export. SPAM stays hidden unless asked for. */
export function leadFilters(sp: Record<string, string | string[] | undefined>) {
  const first = (k: string) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]);
  const f = leadFilterSchema.parse({ type: first("type"), status: first("status"), q: first("q"), page: first("page") });
  const where: Prisma.SubmissionWhereInput = {
    ...(f.type && { type: f.type }),
    status: f.status ?? { not: "SPAM" },
    ...(f.q && { OR: [{ name: { contains: f.q, mode: "insensitive" } }, { email: { contains: f.q, mode: "insensitive" } }, { phone: { contains: f.q } }] }),
  };
  return { ...f, where };
}
