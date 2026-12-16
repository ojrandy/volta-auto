/**
 * Old golfcarts.com URLs that no longer exist in this app (docs/02 rule: anything dropped gets a 301).
 * Paths are written with a trailing slash; `next.config.ts` turns each entry into a permanent redirect.
 * Add a line here whenever a public URL changes.
 */
export const REDIRECTS: { from: string; to: string }[] = [
  // /shop/ is no longer redirected: it is the multi-category shop.
  // Header "Shop Now" target on the live site (no page of its own in the sitemap).
  { from: "/shop-golf-carts/", to: "/shop-all/" },
  // No customer accounts in V1 (docs/01); the contact page is the closest useful landing.
  { from: "/my-account/", to: "/contact-us/" },
];
