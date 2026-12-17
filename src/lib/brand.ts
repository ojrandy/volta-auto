/** Site identity. One place to change the name, contact email or public domain. */
export const SITE_NAME = "Volta Creste";
export const SITE_EMAIL = "info@voltacresteshop.com";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://voltacresteshop.com").replace(/\/$/, "");
