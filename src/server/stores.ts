import "server-only";
import locationsJson from "../../data/locations.json";

export type Store = { slug: string; name: string; city: string; state: string; zip: string; phone: string; url: string; lat: number | null; lng: number | null };

/** Active city stores. DB first, crawled data/locations.json until the DB is seeded. */
async function getStores(): Promise<Store[]> {
  try {
    const { db } = await import("@/lib/db");
    const rows = await db.location.findMany({ where: { active: true } });
    if (rows.length > 0) {
      return rows.map((r) => ({ slug: r.slug, name: r.name, city: r.city, state: r.state, zip: r.zip ?? "", phone: r.phone ?? "", url: `/locations/${r.slug}/`, lat: r.lat, lng: r.lng }));
    }
  } catch {
    // fall through to the crawl
  }
  return locationsJson
    .filter((l) => l.kind === "city")
    .map((l) => ({
      slug: l.slug,
      name: l.name ?? "",
      city: l.city ?? "",
      state: l.state ?? "",
      zip: l.zip ?? "",
      phone: l.phone ?? "",
      url: l.url,
      lat: l.lat ? Number(l.lat) : null,
      lng: l.lng ? Number(l.lng) : null,
    }));
}

const rad = (d: number) => (d * Math.PI) / 180;
function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export async function nearestByCoords(lat: number, lng: number): Promise<Store | null> {
  const stores = (await getStores()).filter((s) => s.lat != null && s.lng != null);
  let best: Store | null = null;
  let bestD = Infinity;
  for (const s of stores) {
    const d = km({ lat, lng }, { lat: s.lat as number, lng: s.lng as number });
    if (d < bestD) {
      best = s;
      bestD = d;
    }
  }
  return best;
}

/**
 * ZIP -> store. Exact ZIP match first; otherwise the store with the closest ZIP number.
 * US ZIP numbers rise west to east in regions, so this is an approximation until a ZIP geocoder is chosen (open question).
 */
export async function nearestByZip(zip: string): Promise<Store | null> {
  const stores = (await getStores()).filter((s) => /^\d{5}$/.test(s.zip));
  const z = Number(zip);
  let best: Store | null = null;
  let bestD = Infinity;
  for (const s of stores) {
    const d = Math.abs(Number(s.zip) - z);
    if (d < bestD) {
      best = s;
      bestD = d;
    }
  }
  return best;
}
