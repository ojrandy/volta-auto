/**
 * Rewrites the old store's name, domain and phone number to Volta Creste in data/*.json and in the database.
 * Image paths, crawl source URLs, slugs and the "Whisper" cart model names are left as they are.
 * Safe to run again. Run: `node scripts/rebrand.mjs` (add --no-db to only rewrite the JSON files).
 */
import { readFileSync, writeFileSync } from "node:fs";

const NAME = "Volta Creste";
const EMAIL = "info@voltacresteshop.com";
const DOMAIN = "voltacresteshop.com";
/** Old-company merger announcement: it cannot be renamed into a sentence that makes sense. */
const DROPPED_POST = "golfcarts-com-is-now-part-of-whisper-outdoor";

const PHONE = String.raw`(?:\+?1[-. ]?)?\(?423\)?[-. ]?722[-. ]?5789`;
const MAIL_LINK = `<a href="mailto:${EMAIL}">${EMAIL}</a>`;
const re = (s, f = "gi") => new RegExp(s, f);

// File paths and crawl sources must survive untouched, even when they contain the old name.
const KEEP = /(https?:\/\/(?:www\.)?golfcarts\.com\/wp-content\/[^\s"'<>)]*|\/(?:media|wp-content)\/[^\s"'<>)]*)/i;

const RULES = [
  // earlier spelling of the new name (the logo says "Creste")
  [/\bVolta Crest\b/g, NAME],
  [/\bVOLTA CREST\b/g, NAME.toUpperCase()],
  // phone number -> email
  [re(`<a [^>]*href="tel:[^"]*?423[-. ]?722[-. ]?5789"[^>]*>[\\s\\S]*?</a>(?:\\s*\\(10AM\\s*-\\s*5PM ET\\))?`), MAIL_LINK],
  [re(`need to speak with Customer Service call `), "need Customer Service, email "],
  [re(`Call today to book your cart today:? (?=${PHONE}|<a href="mailto)`), "Email us to book your cart today: "],
  [re(`Call today:? (?=${PHONE})`), "Email us today: "],
  [/\bCall us at (?=423)/g, "Email us at "],
  [/\bcall us at (?=423)/g, "email us at "],
  [re(`(please )call (?=${PHONE})`), "$1email "],
  [re(`\\bCall (?=${PHONE})`, "g"), "Email "],
  [re(`\\bcall (?=${PHONE})`, "g"), "email "],
  [re(PHONE), EMAIL],
  // old social accounts and sister sites
  [/https?:\/\/(?:www\.)?(?:facebook\.com\/golfcartscom|tiktok\.com\/@golfcartsdotcom)\/?/gi, "/"],
  [/https?:\/\/(?:www\.)?whisperoutdoor\.com[^\s"'<>)]*/gi, "/"],
  // one-off spellings in the old copy
  [/https?:\/\/(?:www\.)?golfcart\.com\/?/gi, "/"],
  [/Golfcarts\.c<\/strong><\/a><strong>om/g, NAME],
  [/(?<=sent to: )golfcarts\./g, `${EMAIL}.`],
  [/\bGolfCarts(?= W\d)/g, NAME],
  [/(?<=“)Cart Nation(?=”)/g, NAME],
  // domain: email, links, then visible text
  [/info@golfcarts\.com/gi, EMAIL],
  [/https?:\/\/(?:www\.)?golfcarts\.com(?=\/)/gi, ""],
  [/https?:\/\/(?:www\.)?golfcarts\.com/gi, "/"],
  [/(?<![\w@./-])(?:www\.)?golfcarts\.com(?=\/[a-z])/gi, DOMAIN],
  // names
  [/Whisper Outdoor\s*(?:×|x|&|&amp;|&#215;)\s*Cart ?Nation/gi, NAME],
  [/Whisper Carts,? LLC/gi, NAME],
  [/\bWhisper Outdoor\b/gi, NAME],
  [/Cart Nation(?= location with Golfcarts\.com)/gi, NAME],
  [/ with Golfcarts\.com(?=\. You)/g, ""],
  [/(?<![\w/-])golf ?carts?\.com(?![\w-])/gi, NAME],
  [/(?<=\b(?:at|At|by|©(?: \d{4})?) )G(?:olf[Cc]arts|OLFCARTS)\b/g, NAME],
  [/(?<=[|–-] )GOLFCARTS\b/g, NAME],
  // the old name also used as a product word ("Electric Golfcarts")
  [/(?<=Premium)(?=Golfcarts)/g, " "],
  [/(?<![\w/.@#-])Golf[Cc]arts(?![\w-]|\.[a-z])/g, "Golf Carts"],
  // "Cart Nation" outside customer reviews (those are quotes and stay as written)
  [/(?<=(?:available at|>) ?)Cart Nation(?=<\/a>| to keep)/g, NAME],
];

export function rebrand(text) {
  // The coupon artwork carried the old logos; this copy (same offers) replaces it.
  return text
    .replaceAll("December-Clearance-Coupon-GC-1231.webp", "volta-crest-december-coupon.webp")
    .split(KEEP)
    .map((part, i) => (i % 2 ? part : RULES.reduce((s, [from, to]) => s.replace(from, to), part)))
    .join("");
}

// Location pages carry no phone numbers (client decision). Numbers added later in the dashboard do show.
const NUM = String.raw`(?:1[-. ]?)?\(?\d{3}\)?[-. ]?\d{3}[-. ]\d{4}`;
const TEL = String.raw`(?:<a [^>]*href="tel:[^"]*"[^>]*>[^<]*</a>|${NUM})`;
const PHONE_RULES = [
  [re(`Call(?: us)? at ${NUM} (?:now|today)!`), "Contact us today!"],
  [re(`give us a (?:ring|call) at ${TEL}`), `email us at ${MAIL_LINK}`],
  [re(`call us at ${TEL}`), `email us at ${MAIL_LINK}`],
  [re(` \\(${TEL}\\)`), ""],
  [re(`(?<=\\b\\d{5}) ${TEL}`), ""],
  // index-page store summaries
  [re(` ${NUM}(?= Get Directions)`), ""],
];
const noPhones = (v, k) => {
  if (k === "phone" || k === "phoneHref") return "";
  if (typeof v === "string") return SKIP_KEYS.has(k) ? v : PHONE_RULES.reduce((s, [from, to]) => s.replace(from, to), v);
  if (Array.isArray(v)) return v.map((x) => noPhones(x, k));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([key, x]) => [key, noPhones(x, key)]));
  return v;
};

const SKIP_KEYS = new Set(["slug", "source", "id"]);
function walk(value, key) {
  if (typeof value === "string") return SKIP_KEYS.has(key) ? value : rebrand(value);
  if (Array.isArray(value)) return value.map((v) => walk(v, key));
  if (value && typeof value === "object" && !(value instanceof Date))
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, k)]));
  return value;
}

for (const name of ["home", "locations", "pages", "posts", "products", "shop-products"]) {
  const file = `data/${name}.json`;
  const raw = readFileSync(file, "utf8");
  let data = JSON.parse(raw);
  if (name === "posts") data = data.filter((p) => p.slug !== DROPPED_POST);
  data = walk(data);
  if (name === "locations") data = noPhones(data);
  const next = JSON.stringify(data, null, name === "shop-products" ? 0 : 2);
  if (next !== raw) {
    writeFileSync(file, next);
    console.log(`${file}: rewritten`);
  }
}

if (!process.argv.includes("--no-db")) {
  try {
    process.loadEnvFile(".env");
  } catch {
    // DATABASE_URL may come from the shell
  }
  const { PrismaPg } = await import("@prisma/adapter-pg");
  const { PrismaClient } = await import("../src/generated/prisma/client.ts");
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  // Customer submissions and admin users are records, not site copy: not touched.
  for (const [model, id] of [["category", "id"], ["product", "id"], ["post", "id"], ["page", "id"], ["location", "id"], ["setting", "key"]]) {
    let changed = 0;
    for (const row of await db[model].findMany()) {
      const data = {};
      for (const [k, v] of Object.entries(row)) {
        if (k === id || k === "slug" || v === null || (typeof v !== "string" && typeof v !== "object") || v instanceof Date) continue;
        const next = walk(v, k);
        if (JSON.stringify(next) !== JSON.stringify(v)) data[k] = next;
      }
      if (Object.keys(data).length) {
        await db[model].update({ where: { [id]: row[id] }, data });
        changed++;
      }
    }
    console.log(`${model}: ${changed} rows rewritten`);
  }
  const { count: cleared } = await db.location.updateMany({ where: { phone: { not: null } }, data: { phone: null } });
  console.log(`location phones removed: ${cleared}`);
  const { count } = await db.post.updateMany({ where: { slug: DROPPED_POST }, data: { published: false } });
  console.log(`merger post unpublished: ${count}`);
  await db.$disconnect();
}
