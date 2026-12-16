import "server-only";
import { cacheLife, cacheTag } from "next/cache";

export type Announcement = {
  title: string;
  offer: string;
  buttonLabel: string;
  href: string;
  /** Dashboard on/off switch; absent (seeded row) means on. */
  enabled?: boolean;
};

export const DEFAULT_ANNOUNCEMENT: Announcement = {
  title: "December Clearance Event",
  offer: "Up to $1300 Off!",
  buttonLabel: "Get Coupon Now",
  href: "/coupon/",
};

function isAnnouncement(v: unknown): v is Announcement {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return ["title", "offer", "buttonLabel", "href"].every(
    (k) => typeof o[k] === "string",
  );
}

/** Setting `announcement`; an empty `title` hides the bar. Falls back to the default if the DB is unreachable. */
export async function getAnnouncement(): Promise<Announcement> {
  "use cache";
  cacheTag("settings");
  cacheLife("hours");
  try {
    const { db } = await import("@/lib/db");
    const row = await db.setting.findUnique({ where: { key: "announcement" } });
    if (row && isAnnouncement(row.value)) return row.value;
  } catch {
    // DB not reachable: the site still renders with the default text.
  }
  return DEFAULT_ANNOUNCEMENT;
}
