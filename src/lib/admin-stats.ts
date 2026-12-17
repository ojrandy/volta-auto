import "server-only";
import { db } from "@/lib/db";

const TZ = "America/New_York";
const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });
const dayLabel = new Intl.DateTimeFormat("en-US", { timeZone: TZ, month: "short", day: "numeric" });

export type Point = { label: string; value: number };

/** Everything the Overview needs in one round trip. Spam is excluded from the lead charts. */
export async function overviewStats() {
  const now = Date.now();
  const days: { key: string; label: string }[] = [];
  for (let i = 59; i >= 0; i--) {
    const d = new Date(now - i * 86_400_000);
    const key = dayKey.format(d);
    if (!days.some((x) => x.key === key)) days.push({ key, label: dayLabel.format(d) });
  }
  const since = new Date(now - 61 * 86_400_000);

  const [recent, newLeads, productsLive, productsAll, postsLive, postsAll, locationsLive, locationsAll, byStatus, latest, categories] = await Promise.all([
    db.submission.findMany({ where: { createdAt: { gte: since }, status: { not: "SPAM" } }, select: { createdAt: true, type: true } }),
    db.submission.count({ where: { status: "NEW" } }),
    db.product.count({ where: { published: true } }),
    db.product.count(),
    db.post.count({ where: { published: true } }),
    db.post.count(),
    db.location.count({ where: { active: true } }),
    db.location.count(),
    db.submission.groupBy({ by: ["status"], _count: { _all: true } }),
    db.submission.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    db.category.findMany({ select: { name: true, _count: { select: { products: true } } } }),
  ]);

  const perDay = new Map<string, number>(days.map((d) => [d.key, 0]));
  for (const r of recent) {
    const k = dayKey.format(r.createdAt);
    if (perDay.has(k)) perDay.set(k, (perDay.get(k) ?? 0) + 1);
  }
  const series: Point[] = days.map((d) => ({ label: d.label, value: perDay.get(d.key) ?? 0 }));
  const last30 = series.slice(-30);
  const prev30 = series.slice(0, series.length - 30);
  const sum = (p: Point[]) => p.reduce((a, b) => a + b.value, 0);
  const total30 = sum(last30);
  const totalPrev = sum(prev30);
  const trend = totalPrev === 0 ? (total30 > 0 ? 100 : 0) : Math.round(((total30 - totalPrev) / totalPrev) * 100);

  const cutoff = now - 30 * 86_400_000;
  const typeCount = new Map<string, number>();
  for (const r of recent) if (r.createdAt.getTime() >= cutoff) typeCount.set(r.type, (typeCount.get(r.type) ?? 0) + 1);
  const byType = [...typeCount].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);

  const statusCount = Object.fromEntries(byStatus.map((s) => [s.status, s._count._all])) as Record<string, number>;

  const byCategory = categories
    .map((c) => ({ label: c.name, value: c._count.products }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  return { byCategory, newLeads, total30, trend, last30, byType, statusCount, productsLive, productsAll, postsLive, postsAll, locationsLive, locationsAll, latest };
}
