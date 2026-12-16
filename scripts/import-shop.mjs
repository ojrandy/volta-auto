/**
 * Turns the store exports in products/*.csv into data/shop-products.json and downloads the photos
 * (resized to WebP) into public/media/shop/<slug>/. Safe to run again: existing images are kept.
 * Run: `node scripts/import-shop.mjs` (add --no-images to rebuild the JSON only).
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import sanitize from "sanitize-html";
import sharp from "sharp";

const SKIP_IMAGES = process.argv.includes("--no-images");
const MAX_IMAGES = 10;
const MAX_PRICE = 200_000; // anything above this in the exports is a typing error

/** RFC 4180 parser: quoted fields may hold commas, quotes and newlines. */
function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') field += c;
      else if (text[i + 1] === '"') (field += '"'), i++;
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") row.push(field), (field = "");
    else if (c === "\n") row.push(field), rows.push(row), (row = []), (field = "");
    else if (c !== "\r") field += c;
  }
  if (field || row.length) row.push(field), rows.push(row);
  const head = rows.shift().map((h) => h.replace(/^﻿/, ""));
  return rows.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}

const tidy = (s) => s.replace(/ /g, " ").replace(/\s+/g, " ").trim();
const slugify = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90).replace(/-$/, "");
const plain = (html) => tidy(sanitize(html.replace(/<\/(p|li|h\d|div)>|<br\s*\/?>/gi, " "), { allowedTags: [], allowedAttributes: {} }).replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;|&gt;/g, " "));

/** Contact details of the source stores. A sentence or list item holding any of these is dropped. */
const CONTACT = /[\w.+-]+@[\w-]+\.\w+|\(?\b\d{3}\)?[-. ]\d{3}[-.]\d{4}\b|femoto|whats\s?app|fe[\s-]*(motor|power)\s*sports?|voltacresteshop|partspro|https?:\/\/|www\./i;
const BLOCK = /^<\/?(p|ul|ol|li|h\d|table|thead|tbody|tr)\b/;
const ALLOWED = { allowedTags: ["h2", "h3", "h4", "p", "br", "strong", "b", "em", "i", "ul", "ol", "li", "table", "thead", "tbody", "tr", "th", "td"], allowedAttributes: {}, transformTags: { h1: "h2" }, nonTextTags: ["script", "style", "textarea", "option"] };

function cleanHtml(raw) {
  const text = sanitize(raw.replace(/\\n/g, "\n").replace(/\r/g, ""), ALLOWED)
    // whole blocks first, so a removed contact line leaves no stray label behind
    .replace(/<(li|h2|h3|h4|tr)>(?:(?!<\/?\1>)[\s\S])*?<\/\1>/g, (block) => (CONTACT.test(plain(block)) ? "" : block))
    .split("\n")
    .map((line) => (CONTACT.test(plain(line)) ? line.split(/(?<=[.!?])\s+/).filter((x) => !CONTACT.test(plain(x))).join(" ") : line))
    .join("\n");
  // The exports mix HTML with bare text lines: give every loose line its own paragraph.
  const html = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => (BLOCK.test(l) || /<\/(p|li|h\d|ul|ol|table)>$/.test(l) ? l : `<p>${l}</p>`))
    .join("\n");
  return sanitize(html, ALLOWED)
    .replace(/<(p|li|h2|h3|h4|strong|b|em|i)>\s*(<br \/>)?\s*<\/\1>/g, "")
    .replace(/<(p|li|h2|h3|h4)>\s*<\/\1>/g, "")
    .replace(/<(ul|ol)>\s*<\/\1>/g, "")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

const BRANDS = ["Yamaha", "Honda", "Kawasaki", "Suzuki", "KTM", "Husqvarna", "Gas Gas", "Polaris", "Sur Ron", "Surron", "Talaria", "E-Ride", "TrailMaster", "TaoTao", "TaoMotor", "Club Car", "E-Z-GO", "Garia", "Cushman", "Massimo", "Evolution", "BMW", "Ford", "Volkswagen", "Toyota", "GMC", "Mercedes", "Audi", "Nissan", "Porsche", "Chevrolet", "RAM", "Dodge", "Hyundai", "Range Rover", "Land Rover", "SEAT", "Opel", "Citroën", "Peugeot"];
const brandOf = (name) => {
  const b = BRANDS.find((x) => new RegExp(`(^|\\W)${x}(\\W|$)`, "i").test(name));
  return b === "Surron" ? "Sur Ron" : (b ?? "Other");
};

function categorise(row, store) {
  const cats = row["tax:product_cat"];
  const title = row.post_title;
  if (store === "cars") {
    const make = cats.split("|").map((c) => c.split(">")[0].trim()).filter(Boolean)[0];
    return { category: "car-parts", sub: make ?? null };
  }
  if (store === "golf") return { category: /Accesories/i.test(cats) ? "golf-cart-parts" : "golf-carts", sub: null };
  if (cats === "PARTS") return { category: "powersports-parts", sub: null };
  if (/SURRON/.test(cats)) return { category: "electric-bikes", sub: null };
  if (/BANSHEE/.test(cats)) return { category: /banshee/i.test(title) ? "banshees" : "atvs-utvs", sub: null };
  if (/DIRTBIKES/.test(cats)) return { category: "dirt-bikes", sub: null };
  if (/MINI BIKES|Mini jeep|Gokarts/.test(cats)) return { category: "mini-bikes-go-karts", sub: null };
  return { category: "atvs-utvs", sub: null };
}

function price(row) {
  const num = (v) => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) && n > 0 && n <= MAX_PRICE ? n : null;
  };
  const regular = num(row.regular_price), sale = num(row.sale_price);
  return sale && regular && sale < regular ? { price: sale, was: regular } : { price: regular ?? sale, was: null };
}

const files = readdirSync("products").filter((f) => f.endsWith(".csv")).sort();
const seenFiles = new Set(), seenRows = new Set();
const slugs = new Set(JSON.parse(readFileSync("data/products.json", "utf8")).map((p) => p.slug));
const products = [], notes = [];

for (const file of files) {
  const text = readFileSync(`products/${file}`, "utf8");
  const hash = createHash("md5").update(text).digest("hex");
  if (seenFiles.has(hash)) {
    notes.push(`skipped ${file}: identical to another export`);
    continue;
  }
  seenFiles.add(hash);
  const rows = parseCsv(text);
  const sample = rows.find((r) => r.images)?.images ?? "";
  const store = sample.includes("partspro") ? "cars" : sample.includes("femotorsport") ? "moto" : "golf";

  for (const row of rows) {
    const name = tidy(row.post_title);
    if (!name || !/^publish/i.test(row.post_status)) continue;
    const sources = row.images.split("|").map((s) => s.split(" ! ")[0].trim()).filter((u) => /^https?:\/\//.test(u));
    const p = price(row);
    const key = `${name}|${p.price}|${sources[0] ?? ""}`.toLowerCase();
    if (seenRows.has(key)) {
      notes.push(`duplicate listing dropped: ${name}`);
      continue;
    }
    seenRows.add(key);
    if (p.price == null) notes.push(`no usable price ("Call for price"): ${name} (export value: ${row.regular_price || "empty"})`);

    const base = slugify(row.post_name || name) || `item-${row.ID}`;
    let slug = base;
    for (let n = 2; slugs.has(slug); n++) slug = `${base}-${n}`;
    slugs.add(slug);

    const body = cleanHtml(row.post_content || row.post_excerpt);
    const excerpt = plain(cleanHtml(row.post_excerpt || "")) || plain(body);
    products.push({
      slug,
      name,
      ...categorise(row, store),
      brand: brandOf(name),
      ...p,
      summary: excerpt.length > 320 ? `${excerpt.slice(0, 320).replace(/\s+\S*$/, "")}…` : excerpt,
      body,
      featured: /featured/.test(row["tax:product_visibility"]),
      date: row.post_date,
      sources: [...new Set(sources)].slice(0, MAX_IMAGES),
    });
  }
}

/** Downloads one photo; returns the public path, or null when it cannot be fetched or decoded. */
async function photo(url, slug, i) {
  const path = `/media/shop/${slug}/${i + 1}.webp`;
  if (existsSync(`public${path}`)) return path;
  if (SKIP_IMAGES) return null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url.replace(/^http:/, "https:"), { signal: AbortSignal.timeout(45_000), headers: { "user-agent": "catalog-import" } });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(String(res.status));
      mkdirSync(`public/media/shop/${slug}`, { recursive: true });
      await sharp(Buffer.from(await res.arrayBuffer())).rotate().resize(1200, 1200, { fit: "inside", withoutEnlargement: true }).webp({ quality: 76 }).toFile(`public${path}`);
      return path;
    } catch {
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    }
  }
  return null;
}

const jobs = products.flatMap((p) => p.sources.map((url, i) => ({ p, url, i })));
const results = new Map();
let next = 0, done = 0, failed = 0;
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (next < jobs.length) {
      const { p, url, i } = jobs[next++];
      const path = await photo(url, p.slug, i);
      if (path) results.set(`${p.slug}|${i}`, path);
      else failed++;
      if (++done % 250 === 0) console.log(`images ${done}/${jobs.length} (${failed} failed)`);
    }
  }),
);

const out = products.map(({ sources, ...p }) => ({
  ...p,
  images: sources.map((_, i) => results.get(`${p.slug}|${i}`)).filter(Boolean).map((url, n) => ({ url, alt: n ? `${p.name}, photo ${n + 1}` : p.name })),
}));
// Listings whose other photos show another business's name and phone number: keep only these, in this order.
const picks = JSON.parse(readFileSync("data/shop-photo-picks.json", "utf8"));
for (const p of out) {
  if (!picks[p.slug]) continue;
  p.images = picks[p.slug].flatMap((n) => p.images.find((i) => i.url.endsWith(`/${n}.webp`)) ?? []).map((i, n) => ({ url: i.url, alt: n ? `${p.name}, photo ${n + 1}` : p.name }));
}
writeFileSync("data/shop-products.json", JSON.stringify(out));

const counts = {};
for (const p of out) counts[p.category] = (counts[p.category] ?? 0) + 1;
const report = [`# Shop import`, ``, `Products: ${out.length}`, ...Object.entries(counts).map(([k, v]) => `- ${k}: ${v}`), ``, `Images: ${results.size} saved, ${failed} failed`, `Products without a photo: ${out.filter((p) => !p.images.length).length}`, ``, `## Notes`, ...notes.map((n) => `- ${n}`), ``];
writeFileSync("data/shop-import-report.md", report.join("\n"));
console.log(report.slice(0, 18).join("\n"));
