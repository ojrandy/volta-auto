import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import * as cheerio from "cheerio";
import pagesJson from "../../data/pages.json";

/**
 * Listing pages are stored as Page rows (body = sanitized crawl HTML). These parsers turn the flat crawled
 * markup into data the components render. DB first, data/pages.json fallback.
 */

export type PageRow = { slug: string; title: string; seoTitle: string | null; seoDescription: string | null; body: string };
export type Faq = { question: string; answerHtml: string };
export type Card = { slug: string; href: string; name: string; image: string; alt: string; lines: string[]; cta: string };
export type Section = { title: string; rows: (string | null)[]; colors?: { src: string; alt: string }[] };
export type Column = { slug: string; href: string; name: string; by: string | null; from: string | null; image: string | null; alt: string; moreLabel: string; shopLabel: string; sections: Section[] };
export type ModelCard = { slug: string; name: string; image: string; alt: string; from: string | null; to: string | null; seats: string; motor: string };
export type AccessoryItem = { href: string; image: string; alt: string; name: string; text: string };
export type OtherCategory = { image: string; title: string; href: string; text: string };

export async function getPage(slug: string): Promise<PageRow | null> {
  "use cache";
  cacheTag("pages");
  cacheLife("hours");
  try {
    const { db } = await import("@/lib/db");
    const r = await db.page.findUnique({ where: { slug } });
    if (r && r.published) return { slug: r.slug, title: r.title, seoTitle: r.seoTitle, seoDescription: r.seoDesc, body: r.body };
  } catch {
    // crawl fallback
  }
  const j = pagesJson.find((x) => x.slug === slug);
  return j ? { slug, title: j.title, seoTitle: j.seoTitle ?? null, seoDescription: j.seoDescription ?? null, body: j.body } : null;
}

const norm = (s: string) => s.replace(/\s+/g, " ").trim();
const slugOf = (href: string | undefined) => href?.match(/\/product\/([^/?#]+)/)?.[1] ?? "";
const load = (html: string) => cheerio.load(`<div id="r">${html}</div>`);

/** FAQ block: after <h2>FAQs</h2>, question = bare text, answer = the next text or the elements that follow it. */
export function parseFaqs(html: string): Faq[] {
  const $ = load(html);
  const nodes = $("#r").contents().toArray();
  const start = nodes.findIndex((n) => n.type === "tag" && n.name === "h2" && /^FAQs?$/i.test($(n).text().trim()));
  if (start < 0) return [];
  const out: { q: string; a: string[] }[] = [];
  for (const n of nodes.slice(start + 1)) {
    if (n.type === "text") {
      const t = norm(n.data);
      if (!t) continue;
      const cur = out[out.length - 1];
      if (!cur || cur.a.length > 0) out.push({ q: t, a: [] });
      else cur.a.push(`<p>${$.html($("<i>").text(t)).replace(/^<i>|<\/i>$/g, "")}</p>`);
    } else if (n.type === "tag" && out.length > 0) {
      out[out.length - 1].a.push($.html(n));
    }
  }
  return out.filter((x) => x.a.length).map((x) => ({ question: x.q, answerHtml: x.a.join("") }));
}

/** Series / seater pages: image, name, "By Whisper", two bullet lines, "<X> Details". */
export function parseCards(html: string): { h1: string; intro: string; cards: Card[] } {
  const $ = load(html);
  const h1 = norm($("h1").first().text());
  const intro = $("#r > p").filter((_, p) => !$(p).prevAll("figure").length && norm($(p).text()).length > 60).map((_, p) => $.html(p)).get().join("");
  const cards: Card[] = [];
  $("#r > figure").each((_, f) => {
    const a = $(f).find("a").first();
    const img = $(f).find("img").first();
    const h3 = $(f).nextAll("h3").first();
    const ps: string[] = [];
    let cta = "";
    let n = h3.next();
    while (n.length && n[0].type === "tag" && n[0].name !== "figure" && n[0].name !== "h2") {
      if (n[0].name === "p") ps.push(...$.html(n).replace(/<\/?p>/g, "").split(/<br\s*\/?>/).map((x) => norm(cheerio.load(x).text())).filter(Boolean));
      if (n[0].name === "a") cta = norm(n.text());
      n = n.next();
    }
    const slug = slugOf(a.attr("href"));
    cards.push({
      slug,
      href: `/product/${slug}/`,
      name: norm(h3.text()),
      image: img.attr("src") ?? "",
      alt: img.attr("alt") ?? "",
      lines: ps.filter((x) => !/^By Whisper$/i.test(x)).slice(0, 2),
      cta: cta || `${norm(h3.text())} Details`,
    });
  });
  return { h1, intro, cards };
}

const HEADINGS = new Set(["Available Colors", "Dimensions", "Load Capacity", "Core Features"]);

/**
 * Comparison pages. Format A (performance/cloud/compare-golf-carts): per cart `<a><img></a> <h2>name</h2> <h2>By</h2>
 * <p>From $</p> ... one <ul><li> per row (empty <ul> = blank row)` closed by a "Shop The X" link.
 */
export function parseColumnsA(html: string): { h1: string; intro: string; columns: Column[] } {
  const $ = load(html);
  const h1 = norm($("h1").first().text());
  const nodes = $("#r").contents().toArray();
  const columns: Column[] = [];
  let cur: Column | null = null;
  let sec: Section | null = null;
  let intro = "";
  let stop = false;
  for (const n of nodes) {
    if (stop) break;
    if (n.type === "text") {
      if (!cur && norm(n.data).length > 40) intro += `<p>${norm(n.data)}</p>`;
      continue;
    }
    if (n.type !== "tag") continue;
    const $n = $(n);
    if (n.name === "h2" && /^FAQs?$/i.test($n.text().trim())) {
      stop = true;
    } else if (n.name === "a" && $n.find("img").length) {
      const img = $n.find("img").first();
      cur = { slug: slugOf($n.attr("href")), href: "", name: "", by: null, from: null, image: img.attr("src") ?? null, alt: img.attr("alt") ?? "", moreLabel: "More Info", shopLabel: "", sections: [] };
      cur.href = `/product/${cur.slug}/`;
      sec = null;
      columns.push(cur);
    } else if (!cur) {
      continue;
    } else if (n.name === "h2") {
      const t = norm($n.text());
      if (!cur.name) cur.name = t;
      else if (!cur.by) cur.by = t;
    } else if (n.name === "p" && /From/i.test($n.text())) {
      cur.from = norm($n.text()).replace(/^From\s*/i, "");
    } else if (n.name === "a") {
      const t = norm($n.text());
      if (/^Shop/i.test(t)) {
        cur.shopLabel = t;
        cur = null;
        sec = null;
      }
    } else if (n.name === "ul") {
      const t = norm($n.find("li").first().text());
      if (!$n.find("li").length) sec?.rows.push(null);
      else if (HEADINGS.has(t)) {
        sec = { title: t, rows: [] };
        cur.sections.push(sec);
      } else sec?.rows.push(t);
    }
  }
  return { h1, intro, columns: columns.filter((c) => c.name) };
}

/** Format B (compare-beast-carts): `<a>Name</a> From $X <a>Shop The X</a> Available Colors <ul><img> Dimensions text ...` */
export function parseColumnsB(html: string): { h1: string; columns: Column[] } {
  const $ = load(html);
  const h1 = norm($("h1").first().text());
  const columns: Column[] = [];
  let cur: Column | null = null;
  let sec: Section | null = null;
  for (const n of $("#r").contents().toArray()) {
    if (n.type === "tag" && n.name === "h2" && /^FAQs?$/i.test($(n).text().trim())) break;
    if (n.type === "tag" && n.name === "a") {
      const t = norm($(n).text());
      if (/^Shop/i.test(t)) {
        if (cur) cur.shopLabel = t;
      } else {
        const slug = slugOf($(n).attr("href"));
        cur = { slug, href: `/product/${slug}/`, name: t, by: null, from: null, image: null, alt: "", moreLabel: "", shopLabel: "", sections: [] };
        sec = null;
        columns.push(cur);
      }
    } else if (!cur) {
      continue;
    } else if (n.type === "text" || (n.type === "tag" && n.name === "br")) {
      const raw = n.type === "text" ? n.data : "";
      for (const line of raw.split("\n").map(norm).filter(Boolean)) {
        if (/^From\b/i.test(line)) cur.from = line.replace(/^From\s*/i, "");
        else if (HEADINGS.has(line)) {
          sec = { title: line, rows: [] };
          cur.sections.push(sec);
        }
        else if (sec) {
          // "Height – 80 “Width – 53 “Length – 116 “Clearance – 16″" keeps its quote marks; split before each label
          sec.rows.push(...line.split(/(?<=[“”″"])\s*(?=[A-Z][a-z]+ –)/).map(norm));
        }
      }
    } else if (n.type === "tag" && n.name === "ul" && sec) {
      const imgs = $(n).find("img");
      if (imgs.length) sec.colors = imgs.map((_, i) => ({ src: $(i).attr("src") ?? "", alt: $(i).attr("alt") ?? "" })).get();
      else sec.rows.push(...$(n).find("li").map((_, l) => norm($(l).text())).get());
    }
  }
  // `<br>`-separated load capacity lines arrive as separate text nodes already; drop empties
  for (const c of columns) for (const s of c.sections) s.rows = s.rows.filter((r) => r === null || r.length > 0);
  return { h1, columns };
}

/** /compare-carts/: "Add Model" cards with `Starting At $x $y`, seats, motor. */
export function parseModels(html: string): { h1: string; intro: string; models: ModelCard[] } {
  const $ = load(html);
  const h1 = norm($("h1").first().text());
  const intro = norm($("#r").contents().toArray().filter((n) => n.type === "text").map((n) => (n as unknown as { data: string }).data).find((t) => norm(t).length > 40) ?? "");
  const models: ModelCard[] = [];
  const nodes = $("#r").contents().toArray();
  let m: ModelCard | null = null;
  let mode = "";
  for (const n of nodes) {
    if (n.type === "tag" && n.name === "h2" && /^FAQs?$/i.test($(n).text().trim())) break;
    if (n.type === "tag" && n.name === "img") {
      m = { slug: "", name: "", image: $(n).attr("src") ?? "", alt: $(n).attr("alt") ?? "", from: null, to: null, seats: "", motor: "" };
      models.push(m);
    } else if (!m) continue;
    else if (n.type === "tag" && n.name === "h2") {
      const t = norm($(n).text());
      if (/^Starting/i.test(t)) mode = "price";
      else if (/^SEATS/i.test(t)) mode = "seats";
      else if (/^MOTOR/i.test(t)) mode = "motor";
      else {
        m.name = t;
        m.slug = slugOf($(n).find("a").attr("href"));
      }
    } else if (n.type === "text") {
      const t = norm(n.data);
      if (!t) continue;
      if (mode === "price") {
        const nums = t.match(/[\d,]+/g) ?? [];
        m.from = nums[0] ? `$${nums[0]}` : null;
        m.to = nums[1] ? `$${nums[1]}` : null;
        mode = "";
      } else if (mode === "seats") {
        m.seats = t;
        mode = "";
      }
    } else if (n.type === "tag" && n.name === "ul" && mode === "motor") {
      m.motor = norm($(n).text());
      mode = "";
    }
  }
  return { h1, intro, models: models.filter((x) => x.name) };
}

/** Accessory category pages: hero image, h1, intro, product tiles, "other categories" tiles, trailing text. */
export function parseAccessory(html: string): { h1: string; heroImage: string | null; intro: string; heading: string; items: AccessoryItem[]; others: OtherCategory[]; otherHeading: string; rest: string } {
  const $ = load(html);
  const h1 = norm($("h1").first().text());
  const hero = $("#r > img").first();
  const intro = $("#r > p").slice(0, 3).map((_, p) => $.html(p)).get().join("");
  const items: AccessoryItem[] = [];
  const others: OtherCategory[] = [];
  const nodes = $("#r").children().toArray();
  let heading = "";
  let otherHeading = "";
  let mode: "items" | "others" | "" = "";
  let rest = "";
  for (let i = 0; i < nodes.length; i++) {
    const $n = $(nodes[i]);
    const name = nodes[i].type === "tag" ? nodes[i].name : "";
    if (name === "h2") {
      const t = norm($n.text());
      if (/Shop (Our )?(Other|by) Categor/i.test(t)) {
        mode = "others";
        otherHeading = t;
      } else if (!mode && !items.length) {
        mode = "items";
        heading = t;
      }
      else if (mode === "items" && $n.find("a").length) {
        const a = $n.find("a").first();
        const img = $n.prevAll("a").filter((_, x) => $(x).find("img").length > 0).first().find("img").first();
        const p = $n.nextAll("p").first();
        items.push({ href: a.attr("href") ?? "", image: img.attr("src") ?? "", alt: img.attr("alt") ?? "", name: norm(a.text()), text: /Add to cart/i.test(p.text()) ? "" : norm(p.text()) });
      } else if (mode === "others" || mode === "") {
        mode = "";
        rest += $.html($n);
      }
    } else if (mode === "others" && name === "h3") {
      const a = $n.nextAll("a").first();
      const img = $n.prevAll("img").first();
      others.push({ image: img.attr("src") ?? "", title: norm($n.text()), href: a.attr("href") ?? "", text: norm(a.text()) });
    } else if (!mode && name !== "img" && name !== "h1" && name !== "a") {
      // trailing content after the tiles (shipping / FAQ prose)
    }
  }
  return { h1, heroImage: hero.attr("src") ?? null, intro, heading, items, others, otherHeading, rest };
}

/** Cached parse for a stored page. */
export async function getCardsPage(slug: string) {
  const page = await getPage(slug);
  if (!page) return null;
  return { page, ...parseCards(page.body), faqs: parseFaqs(page.body) };
}
export async function getColumnsPage(slug: string, format: "A" | "B") {
  const page = await getPage(slug);
  if (!page) return null;
  const parsed = format === "A" ? parseColumnsA(page.body) : { ...parseColumnsB(page.body), intro: "" };
  return { page, ...parsed, faqs: parseFaqs(page.body) };
}
export async function getModelsPage(slug: string) {
  const page = await getPage(slug);
  return page ? { page, ...parseModels(page.body), faqs: parseFaqs(page.body) } : null;
}
export async function getAccessoryPage(slug: string) {
  const page = await getPage(slug);
  return page ? { page, ...parseAccessory(page.body) } : null;
}
