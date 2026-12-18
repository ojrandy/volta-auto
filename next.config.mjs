// Plain JS on purpose: the cPanel host cannot compile TypeScript configs. Node strips the types from redirects.ts.
import { REDIRECTS } from "./src/lib/redirects.ts";

const isDev = process.env.NODE_ENV !== "production";

/**
 * CSP. Next inlines small hydration scripts, so script-src needs 'unsafe-inline' (a nonce would make every page dynamic,
 * which cacheComponents prerendering rules out). 'unsafe-eval' is dev only (React refresh).
 * YouTube is the only third-party embed; OSM tiles feed the Leaflet map; Vercel Blob serves uploaded images.
 */
// Smartsupp live chat (script, websocket, widget iframe, assets).
const SS = "https://*.smartsuppchat.com https://*.smartsupp.com https://*.smartsuppcdn.com https://*.smartsupp-widget.com";
const SS_WS = "wss://*.smartsuppchat.com wss://*.smartsupp.com";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${SS}${isDev ? " 'unsafe-eval'" : ""}`,
  `style-src 'self' 'unsafe-inline' ${SS}`,
  `img-src 'self' data: blob: ${SS} https://*.public.blob.vercel-storage.com https://tile.openstreetmap.org https://*.tile.openstreetmap.org https://i.ytimg.com`,
  `font-src 'self' data: ${SS}`,
  `connect-src 'self' ${SS} ${SS_WS}` + (isDev ? " ws:" : ""),
  `frame-src https://www.youtube-nocookie.com https://www.youtube.com ${SS}`,
  `media-src 'self' https://*.public.blob.vercel-storage.com ${SS}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(process.env.VERCEL ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self), payment=(), usb=()" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

/** @type {import("next").NextConfig} */
const nextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Receipt uploads are capped at 4 MB; the default Server Action body limit is 1 MB.
  experimental: { serverActions: { bodySizeLimit: "5mb" }, optimizePackageImports: ["lucide-react", "radix-ui"] },
  async headers() {
    const longCache = [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }];
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/media/:path*", headers: longCache },
      { source: "/images/:path*", headers: longCache },
    ];
  },
  async redirects() {
    return REDIRECTS.map((r) => ({ source: r.from, destination: r.to, permanent: true }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
