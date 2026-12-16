/** "July 1, 2026" (en-US, UTC so the server and the crawl agree). */
export const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
