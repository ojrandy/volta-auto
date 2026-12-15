import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import homeJson from "../../data/home.json";

export type Home = typeof homeJson;
export type HomeCard = Home["cards"][number];

function isHome(v: unknown): v is Home {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return ["hero", "intro", "tabCards", "banners", "faqs"].every((k) => k in o);
}

/** Setting `home` (editable in the dashboard); falls back to the crawled data/home.json. */
export async function getHome(): Promise<Home> {
  "use cache";
  cacheTag("settings");
  cacheLife("hours");
  try {
    const { db } = await import("@/lib/db");
    const row = await db.setting.findUnique({ where: { key: "home" } });
    if (row && isHome(row.value)) return row.value;
  } catch {
    // DB not reachable: render the crawled content.
  }
  return homeJson;
}

/**
 * Cards per series tab. Order and tab membership come from the home content;
 * name and the two bullet lines are taken from the Product row when it exists.
 */
export async function getTabs(): Promise<{ tab: string; cards: HomeCard[] }[]> {
  "use cache";
  cacheTag("settings", "products");
  cacheLife("hours");
  const home = await getHome();
  const bySlug = new Map<string, { name: string; l1: string | null; l2: string | null }>();
  try {
    const { db } = await import("@/lib/db");
    const rows = await db.product.findMany({
      where: { published: true, slug: { in: [...new Set(home.cards.map((c) => c.slug))] } },
      select: { slug: true, name: true, cardLine1: true, cardLine2: true },
    });
    for (const r of rows) bySlug.set(r.slug, { name: r.name, l1: r.cardLine1, l2: r.cardLine2 });
  } catch {
    // DB not reachable or empty: use the crawled cards as-is.
  }
  return home.tabCards.map((t) => ({
    tab: t.tab,
    cards: t.cards.map((c) => {
      const p = bySlug.get(c.slug);
      if (!p) return c;
      return { ...c, name: c.name.startsWith("The Beast") ? c.name : p.name, lines: [p.l1 ?? c.lines[0], p.l2 ?? c.lines[1]] };
    }),
  }));
}
