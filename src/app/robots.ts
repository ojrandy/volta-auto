import { SITE_URL } from "@/lib/brand";
import type { MetadataRoute } from "next";

const SITE = SITE_URL;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin/", "/api/", "/cart/", "/checkout/"] }],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
