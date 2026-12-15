#!/usr/bin/env node
/**
 * One-off content crawler for golfcarts.com (read-only GET requests only).
 *
 *   node scripts/crawl.mjs                 full run
 *   node scripts/crawl.mjs --only=products,locations
 *   node scripts/crawl.mjs --no-images --no-shots --limit=5     quick smoke test
 *
 * Writes:  data/{products,posts,pages,locations,home}.json, data/crawl-report.md
 *          public/media/<type>/<slug>/<file>   (images, rewritten to /media/...)
 *          docs/reference/<template>-<width>.png
 * Raw HTML is cached in data/.cache so a re-run only downloads what is missing.
 *
 * Rules: GET only, one request per 300 ms, generic UA, never touches /cart,
 * /checkout, /my-account, never submits a form. The browser pass (rendered
 * price block, screenshots) only navigates and reads; it clicks nothing.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import * as cheerio from "cheerio";
import sanitizeHtml from "sanitize-html";

const ORIGIN = "https://golfcarts.com";
const UA = "content-migration-bot/1.0";
const GAP_MS = 300;
const ROOT = path.resolve(import.meta.dirname, "..");
const DATA = path.join(ROOT, "data");
const CACHE = path.join(DATA, ".cache");
const MEDIA = path.join(ROOT, "public", "media");
const REF = path.join(ROOT, "docs", "reference");
const BLOCKED = /^\/(cart|checkout|my-account)(\/|$)/;

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  }),
);
const ONLY = args.only ? String(args.only).split(",") : null;
const LIMIT = args.limit ? Number(args.limit) : Infinity;
const want = (k) => !ONLY || ONLY.includes(k);

const report = { failures: [], warnings: [], notes: [] };
const fail = (what, why) => report.failures.push(`${what} — ${why}`);
const warn = (m) => report.warnings.push(m);

fs.mkdirSync(CACHE, { recursive: true });
fs.mkdirSync(REF, { recursive: true });

/* ───────────────────────── polite HTTP ───────────────────────── */
let lastStart = 0;
let chain = Promise.resolve();
function throttled(fn) {
  const run = chain.then(async () => {
    const wait = lastStart + GAP_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastStart = Date.now();
    return fn();
  });
  chain = run.catch(() => {});
  return run;
}

async function get(url, { binary = false, tries = 3 } = {}) {
  const u = new URL(url, ORIGIN);
  if (BLOCKED.test(u.pathname)) throw new Error(`blocked path ${u.pathname}`);
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await throttled(() =>
        fetch(u, { method: "GET", headers: { "user-agent": UA, accept: "*/*" }, redirect: "follow", signal: AbortSignal.timeout(45000) }),
      );
      if (res.status === 404 || res.status === 403) throw Object.assign(new Error(`HTTP ${res.status}`), { final: true });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return binary ? Buffer.from(await res.arrayBuffer()) : await res.text();
    } catch (e) {
      lastErr = e;
      if (e.final) break;
      await new Promise((r) => setTimeout(r, 800 * (i + 1)));
    }
  }
  throw lastErr;
}

async function getCached(url) {
  const key = crypto.createHash("sha1").update(url).digest("hex").slice(0, 16);
  const f = path.join(CACHE, key + ".txt");
  if (fs.existsSync(f)) return fs.readFileSync(f, "utf8");
  const txt = await get(url);
  fs.writeFileSync(f, txt);
  return txt;
}
const getJson = async (url) => JSON.parse(await getCached(url));

async function restAll(endpoint, extra = "") {
  const out = [];
  for (let page = 1; ; page++) {
    let batch;
    try {
      batch = await getJson(`${ORIGIN}/wp-json/wp/v2/${endpoint}?per_page=100&page=${page}${extra}`);
    } catch (e) {
      if (page > 1) break; // past the last page → 400
      throw e;
    }
    out.push(...batch);
    if (batch.length < 100) break;
  }
  return out;
}

/* ───────────────────────── sitemaps ───────────────────────── */
async function sitemap(name) {
  const xml = await getCached(`${ORIGIN}/${name}-sitemap.xml`);
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}
const pathOf = (u) => new URL(u, ORIGIN).pathname;
const trimSlashes = (p) => p.replace(/^\/+|\/+$/g, "");

/* ───────────────────────── media registry ───────────────────────── */
// source URL (largest variant) → local /media path. Planned synchronously,
// downloaded at the end, so every body can be rewritten while parsing.
const mediaPlan = new Map(); // bigUrl → { local, candidates: [bigUrl, original] }
const usedLocal = new Map(); // local → bigUrl

const abs = (u, base = ORIGIN) => {
  try {
    return new URL(u, base).href;
  } catch {
    return null;
  }
};
const bigOf = (u) => u.replace(/-\d{2,4}x\d{2,4}(?=\.[a-z0-9]+(?:$|\?))/i, "").replace(/\?.*$/, "");

function plan(url, type, slug) {
  if (!url || url.startsWith("data:")) return url;
  const full = abs(url);
  if (!full || !/^https?:/.test(full)) return url;
  const big = bigOf(full);
  if (mediaPlan.has(big)) return mediaPlan.get(big).local;
  let name = decodeURIComponent(path.basename(new URL(big).pathname)).replace(/[^\w.\-]+/g, "_");
  if (!name || !path.extname(name)) name += ".bin";
  let local = `/media/${type}/${slug || "_"}/${name}`;
  if (usedLocal.has(local) && usedLocal.get(local) !== big) {
    const h = crypto.createHash("sha1").update(big).digest("hex").slice(0, 6);
    local = local.replace(/(\.[^.]+)$/, `-${h}$1`);
  }
  usedLocal.set(local, big);
  const plain = full.replace(/\?.*$/, "");
  const candidates = big === plain ? [big] : [big, plain];
  // the sister site (same media library, no /sites/4 prefix) hosts some option previews
  if (/^https:\/\/golfcarts\.com\/wp-content\/uploads\/(?!sites\/)/.test(big)) candidates.push(big.replace("golfcarts.com", "whisperoutdoor.com"));
  mediaPlan.set(big, { local, candidates });
  return local;
}

async function downloadAll() {
  const entries = [...mediaPlan.entries()];
  let ok = 0, skipped = 0, bad = 0, bytes = 0, seen = 0;
  const queue = [...entries];
  const worker = async () => {
    for (let item; (item = queue.shift()); ) {
      const [big, { local, candidates }] = item;
      const dest = path.join(ROOT, "public", local);
      seen++;
      if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
        skipped++;
        continue;
      }
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      let done = false;
      for (const c of candidates) {
        try {
          const buf = await get(c, { binary: true, tries: 2 });
          fs.writeFileSync(dest, buf);
          bytes += buf.length;
          ok++;
          done = true;
          break;
        } catch {
          /* try next candidate */
        }
      }
      if (!done) {
        bad++;
        fail(`image ${big}`, "all candidates failed");
      }
      if (seen % 50 === 0) console.log(`  images: ${seen}/${entries.length} (ok ${ok}, failed ${bad})`);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  return { total: entries.length, ok, skipped, bad, bytes };
}

/* ───────────────────────── sanitising ───────────────────────── */
const bgUrl = (style = "") => (style.match(/url\(["']?([^"')]+)["']?\)/) || [])[1];
const bestImgSrc = ($, el) => {
  const $el = $(el);
  const cands = [$el.attr("data-large_image"), $el.attr("data-src"), $el.attr("data-lazy-src"), $el.attr("src")];
  const srcset = $el.attr("data-srcset") || $el.attr("srcset");
  if (srcset) {
    const best = srcset
      .split(",")
      .map((s) => s.trim().split(/\s+/))
      .sort((a, b) => parseInt(b[1] || "0") - parseInt(a[1] || "0"))[0];
    if (best) cands.push(best[0]);
  }
  return cands.find((c) => c && !c.startsWith("data:"));
};

/** Parse HTML, localise images, then run the allow-list sanitiser. */
function clean(html, type, slug) {
  if (!html) return "";
  const $ = cheerio.load(`<div id="__r">${html}</div>`, null, false);
  $("script,style,noscript,form,svg,button,input,select,textarea,nav").remove();
  $("img").each((_, el) => {
    const src = bestImgSrc($, el);
    if (!src) return void $(el).remove();
    $(el).attr("src", plan(src, type, slug));
    ["srcset", "data-srcset", "sizes", "data-src", "data-lazy-src", "class", "style"].forEach((a) => $(el).removeAttr(a));
  });
  $("a[href]").each((_, el) => {
    let h = $(el).attr("href");
    if (/^https?:\/\/(www\.)?golfcarts\.com/i.test(h)) h = h.replace(/^https?:\/\/(www\.)?golfcarts\.com/i, "") || "/";
    $(el).attr("href", h);
  });
  const out = sanitizeHtml($("#__r").html(), {
    allowedTags: [
      "h1","h2","h3","h4","h5","h6","p","br","hr","ul","ol","li","a","strong","b","em","i","u","blockquote",
      "img","figure","figcaption","table","thead","tbody","tr","th","td","iframe","sup","sub","small",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "width", "height"],
      iframe: ["src", "title", "allowfullscreen", "width", "height"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedIframeHostnames: ["www.youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"],
    transformTags: {
      a: (tag, attribs) => {
        if (attribs.target === "_blank") attribs.rel = "noopener noreferrer";
        return { tagName: tag, attribs };
      },
    },
    exclusiveFilter: (f) => (f.tag === "p" || f.tag === "a" || f.tag === "li") && !f.text.trim() && !f.mediaChildren?.length,
  });
  return out.replace(/\n{3,}/g, "\n\n").trim();
}

const txt = (s) => (s || "").replace(/\s+/g, " ").trim();
const decode = (s) => cheerio.load(`<i>${s || ""}</i>`)("i").text();
const money = (s) => {
  const m = String(s ?? "").replace(/,/g, "").match(/\$?\s*(\d+(?:\.\d{1,2})?)/);
  return m ? Number(m[1]) : null;
};
const youtubeIds = (html) => [
  ...new Set([...html.matchAll(/(?:youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=)|youtu\.be\/)([\w-]{11})/g)].map((m) => m[1])),
];
const ytUrls = (html) => youtubeIds(html).map((id) => `https://www.youtube.com/watch?v=${id}`);
const writeJson = (name, data) => fs.writeFileSync(path.join(DATA, name), JSON.stringify(data, null, 2));

/* ───────────────────────── products ───────────────────────── */
function parseOptions($) {
  const groups = [];
  $(".tc-container.cpf-element").each((_, el) => {
    const $g = $(el);
    const rawLabel = txt($g.find(".tm-epo-element-label").first().text());
    if (!rawLabel) return;
    const label = rawLabel.replace(/^\*\s*/, "");
    const ul = $g.find("ul.tmcp-ul-wrap").first();
    const cls = ul.attr("class") || "";
    const type = /textfield/.test(cls) ? "text" : /checkbox/.test(cls) ? "checkbox" : /select/.test(cls) && ul.find("select").length ? "select" : "radio";
    const group = {
      label,
      required: /^\*/.test(rawLabel) || $g.hasClass("tc-is-required"),
      type,
      swatches: $g.find(".tmhexcolorimage, li.tc-mode-images").length > 0,
      choices: [],
    };
    if (type === "text") {
      group.placeholder = ul.find("input").attr("placeholder") || "";
    } else if (ul.find("select").length) {
      ul.find("select option").each((_, o) => {
        group.choices.push({ label: txt($(o).text()), value: $(o).attr("value") ?? "", priceDelta: money($(o).attr("data-price")) ?? 0 });
      });
    } else {
      ul.find("li.tmcp-field-wrap").each((_, li) => {
        const $i = $(li).find("input").first();
        const rules = (() => {
          try {
            return JSON.parse($i.attr("data-rules") || "[]");
          } catch {
            return [];
          }
        })();
        const price = money($i.attr("data-price")) || money(rules[0]) || 0;
        const labelText = txt($(li).find(".tc-label-text").text()) || txt($(li).find("label").text());
        const swatchImg = $(li).find("img").first().attr("src") || $(li).find("img").first().attr("data-src");
        const hex = ($(li).find("[style*='background']").attr("style") || "").match(/#[0-9a-f]{3,8}\b/i)?.[0] || ($i.attr("data-color") || null);
        group.choices.push({
          label: labelText,
          value: ($i.attr("value") || "").replace(/_\d+$/, ""),
          priceDelta: price,
          swatchImage: swatchImg ? plan(swatchImg, "products", "_options") : null,
          swatchHex: hex,
          previewImage: $i.attr("data-imagep") ? plan($i.attr("data-imagep"), "products", "_options") : $i.attr("data-image") ? plan($i.attr("data-image"), "products", "_options") : null,
          checkedByDefault: $i.is("[checked]") || $i.attr("aria-checked") === "true",
        });
      });
    }
    groups.push(group);
  });
  return groups;
}

function summarise($, mainHtml) {
  const ld = $('script[type="application/ld+json"]')
    .map((_, e) => $(e).html())
    .get()
    .map((s) => {
      try {
        return JSON.parse(s);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  const nodes = ld.flatMap((j) => (j["@graph"] ? j["@graph"] : [j]));
  return nodes.find((n) => n["@type"] === "Product") || null;
}

async function parseProduct(url, catNames, rest) {
  const html = await getCached(url);
  const $ = cheerio.load(html);
  const slug = trimSlashes(pathOf(url)).replace(/^product\//, "");
  const bodyClass = $("body").attr("class") || "";
  const id = Number((bodyClass.match(/postid-(\d+)/) || [])[1]) || rest?.id || null;
  const catClasses = $("[class*='product_cat-']").map((_, e) => $(e).attr("class")).get().join(" ");
  const cats = [...new Set([...catClasses.matchAll(/(?:^|\s)product_cat-([\w-]+)/g)].map((m) => m[1]))];
  const catEntries = cats.map((c) => ({ slug: c, name: catNames.get(c) || c }));
  const kind = cats.includes("cart") ? "cart" : "accessory";
  const ld = summarise($);
  const name = txt($("h1.product_title").first().text()) || decode(rest?.title?.rendered);

  // gallery — largest image of every slide, in order
  const images = [];
  const seen = new Set();
  $(".woocommerce-product-gallery__image").each((_, el) => {
    const $a = $(el).find("a").first();
    const $img = $(el).find("img").first();
    const src = $a.attr("href") || bestImgSrc($, $img);
    if (!src) return;
    const big = bigOf(abs(src));
    if (seen.has(big)) return;
    seen.add(big);
    images.push({ url: plan(src, "products", slug), alt: $img.attr("alt") || name, source: big });
  });

  // price block verbatim (static HTML); carts get the rendered text later
  const textLines = ($el) =>
    $el
      .find("*")
      .addBack()
      .contents()
      .filter((_, n) => n.type === "text")
      .map((_, n) => txt($(n).text()))
      .get()
      .filter(Boolean);
  const priceBlockStatic = $(".lpi-ctm-summary").first().length ? textLines($(".lpi-ctm-summary").first()) : textLines($("p.price").first());
  const msrpLine = txt($(".product-details, .summary").text()).match(/MSRP:?\s*\$[\d,]+/i)?.[0] || null;

  const mainContent = $(".product-bottom").length ? $(".product-bottom").html() : "";
  const description = clean($(".woocommerce-product-details__short-description").html() || "", "products", slug);
  const body = clean(rest?.content?.rendered || mainContent, "products", slug);
  const related = [
    ...new Set(
      $("section.related a[href*='/product/']")
        .map((_, a) => trimSlashes(pathOf($(a).attr("href"))).replace(/^product\//, ""))
        .get(),
    ),
  ].filter((s) => s !== slug);

  const infoSheet = $("a[href$='.pdf']")
    .map((_, a) => $(a).attr("href"))
    .get()
    .find((h) => /spec|info|sheet/i.test(h) || true);

  const specs = {};
  $("table.woocommerce-product-attributes tr").each((_, tr) => {
    specs[txt($(tr).find("th").text())] = txt($(tr).find("td").text());
  });

  const mainOnly = $("main").length ? $("main").html() : html;
  const aggr = ld?.aggregateRating;
  const rating = aggr?.ratingValue ? Number(aggr.ratingValue) : null;
  const reviewCount = aggr?.reviewCount ? Number(aggr.reviewCount) : null;

  return {
    id,
    slug,
    url: pathOf(url),
    name,
    kind,
    category: cats.find((c) => !["cart", "new", "compare-cart", "compare-cart-six-models"].includes(c)) || cats[0] || null,
    categories: catEntries,
    prices: {
      msrp: money(msrpLine),
      jsonLd: ld?.offers ? { price: money(ld.offers.price ?? ld.offers.lowPrice ?? ld.offers[0]?.price), currency: ld.offers.priceCurrency ?? null } : null,
      regular: rest ? null : null,
      amountsInBlock: [...new Set((priceBlockStatic.join(" ").match(/\$[\d,]+(?:\.\d\d)?/g) || []).map(money))],
    },
    priceBlock: priceBlockStatic, // overwritten with the rendered text for carts
    priceBlockStatic,
    promo: priceBlockStatic.filter((l) => /sale|clearance|event|ends|off\b|rebate|coupon|0%/i.test(l)),
    description,
    body,
    images,
    videos: ytUrls(mainOnly),
    rating,
    reviewCount,
    options: parseOptions($),
    related,
    infoSheetUrl: infoSheet ? plan(infoSheet, "products", slug) : null,
    specs,
    seo: { title: txt(rest?.yoast_head_json?.title || $("title").text()), description: rest?.yoast_head_json?.description || $('meta[name="description"]').attr("content") || "" },
  };
}

/* ───────────────────────── locations ───────────────────────── */
async function parseLocation(url) {
  const html = await getCached(url);
  const $ = cheerio.load(html);
  const p = trimSlashes(pathOf(url)); // locations/<state>/<city> or locations/<city>
  const parts = p.split("/").slice(1);
  const slug = parts.join("/") || "index";
  const flat = slug.replace(/\//g, "-");
  const base = { slug, url: pathOf(url), seo: { title: txt($("title").text()), description: $('meta[name="description"]').attr("content") || "" } };
  const marker = $(".marker").first();
  if (marker.length && $(".hours").length) {
    const addrLines = $(".infowindow p").first().text().split("\n").map(txt).filter(Boolean);
    const crumb = txt($(".breadcrumb_last").text()); // "Fort Smith, AR"
    const [city, st] = crumb.split(",").map(txt);
    const hours = {};
    $(".hours > div").each((_, d) => {
      const day = txt($(d).find(".day").text()).toLowerCase();
      if (day) hours[day] = txt($(d).find(".time").text());
    });
    const phoneA = $("a.phone").first();
    const bannerImg = bgUrl($(".location-img").attr("style"));
    return {
      ...base,
      kind: "city",
      name: txt($(".infowindow h5").first().text()) || crumb,
      state: st || "",
      stateSlug: parts.length === 2 ? parts[0] : null,
      city: city || "",
      address: addrLines.join(", "),
      addressLines: addrLines,
      zip: (addrLines.join(" ").match(/\b\d{5}\b/) || [])[0] || null,
      phone: txt(phoneA.text()) || null,
      phoneHref: phoneA.attr("href") || null,
      hours,
      lat: marker.attr("data-lat") ? Number(marker.attr("data-lat")) : null,
      lng: marker.attr("data-lng") ? Number(marker.attr("data-lng")) : null,
      h1: txt($("h1").first().text()),
      image: bannerImg ? plan(bannerImg, "locations", flat) : null,
      about: clean($(".about-section .inner").html(), "locations", flat),
    };
  }
  if (!parts.length) {
    // /locations/ index: the searchable list of every store
    const children = $("a[href*='/locations/']")
      .map((_, a) => {
        const $a = $(a);
        const h = pathOf($a.attr("href"));
        if (trimSlashes(h).split("/").length < 2) return null;
        const row = $a.closest("li, .location-item, div[class*='location']");
        return { url: h, text: txt(row.text()).slice(0, 200) };
      })
      .get()
      .filter(Boolean);
    return { ...base, kind: "index", name: txt($("h1").first().text()), state: "", stateSlug: null, children: [...new Map(children.map((c) => [c.url, c])).values()], body: "" };
  }
  // state landing page (content only; city list is attached after the crawl)
  return {
    ...base,
    kind: "state",
    name: txt($("h1").first().text()),
    state: parts[0],
    stateSlug: parts[0],
    children: [],
    body: clean($("main .container.mx-auto").map((_, e) => $.html(e)).get().join("\n"), "locations", flat),
  };
}

/* ───────────────────────── posts / pages ───────────────────────── */
async function crawlPosts(urls) {
  const posts = await restAll("posts", "&_fields=id,date,slug,link,title,excerpt,content,categories,featured_media,yoast_head_json");
  const cats = new Map((await restAll("categories", "&_fields=id,name,slug")).map((c) => [c.id, c.name]));
  const mediaIds = [...new Set(posts.map((p) => p.featured_media).filter(Boolean))];
  const media = new Map();
  for (let i = 0; i < mediaIds.length; i += 40) {
    const chunk = await getJson(`${ORIGIN}/wp-json/wp/v2/media?per_page=100&include=${mediaIds.slice(i, i + 40).join(",")}&_fields=id,source_url,alt_text`);
    chunk.forEach((m) => media.set(m.id, m));
  }
  const inMap = new Set(urls.map((u) => trimSlashes(pathOf(u))));
  const out = posts.slice(0, LIMIT).map((p) => {
    const slug = p.slug;
    const m = media.get(p.featured_media);
    if (!inMap.has(slug)) warn(`post "${slug}" is in the REST API but not in post-sitemap.xml`);
    return {
      id: p.id,
      slug,
      url: `/${slug}/`,
      title: decode(p.title.rendered),
      date: p.date,
      category: p.categories.map((c) => cats.get(c)).find((n) => n && n !== "Uncategorized") || null,
      excerpt: txt(decode(sanitizeHtml(p.excerpt.rendered, { allowedTags: [] }))),
      body: clean(p.content.rendered, "posts", slug),
      cover: m ? plan(m.source_url, "posts", slug) : null,
      coverAlt: m?.alt_text || "",
      seo: { title: p.yoast_head_json?.title || "", description: p.yoast_head_json?.description || "" },
    };
  });
  for (const u of urls) {
    const s = trimSlashes(pathOf(u));
    if (s && s !== "blog" && !posts.some((p) => p.slug === s)) warn(`sitemap post "${s}" not returned by REST API`);
  }
  return out;
}

async function crawlPages(urls) {
  const rest = await restAll("pages", "&_fields=id,slug,link,title,content,featured_media,yoast_head_json");
  const byPath = new Map(rest.map((p) => [pathOf(p.link), p]));
  const out = [];
  for (const u of urls.slice(0, LIMIT)) {
    const pth = pathOf(u);
    if (BLOCKED.test(pth)) {
      report.notes.push(`skipped ${pth} (blocked path)`);
      continue;
    }
    const slug = trimSlashes(pth) || "home";
    const r = byPath.get(pth);
    let title, bodyHtml, seoTitle, seoDesc, source;
    if (r) {
      title = decode(r.title.rendered);
      bodyHtml = r.content.rendered;
      seoTitle = r.yoast_head_json?.title;
      seoDesc = r.yoast_head_json?.description;
      source = "rest";
    } else {
      try {
        const html = await getCached(abs(pth));
        const $ = cheerio.load(html);
        title = txt($("h1").first().text()) || txt($("title").text());
        bodyHtml = $("main").html() || "";
        seoTitle = txt($("title").text());
        seoDesc = $('meta[name="description"]').attr("content");
        source = "html";
      } catch (e) {
        fail(`page ${pth}`, e.message);
        continue;
      }
    }
    out.push({
      slug,
      url: pth,
      title,
      seoTitle: seoTitle || null,
      seoDescription: seoDesc || null,
      source,
      body: slug === "home" ? "" : clean(bodyHtml, "pages", slug.replace(/\//g, "-")),
    });
  }
  return out;
}

/* ───────────────────────── home ───────────────────────── */
async function crawlHome() {
  const html = await getCached(`${ORIGIN}/`);
  const $ = cheerio.load(html);
  $("script,style,noscript").remove(); // svg kept: footer/header icons
  const T = (el) => txt($(el).text());
  const lines = (el) => $(el).text().split("\n").map(txt).filter(Boolean);
  const bgOf = (el) => {
    const $el = $(el);
    return $el.attr("data-background-image") || $el.attr("data-bg") || bgUrl($el.attr("style")) || $el.find("img").first().attr("data-src") || $el.find("img").first().attr("src");
  };
  const link = (a) => ({ text: T(a), href: (($(a).attr("href") || "").replace(/^https?:\/\/(www\.)?golfcarts\.com/i, "")) || null });
  const img = (u, name) => (u ? plan(u, "home", name) : null);
  const uniq = (arr) => [...new Set(arr)];

  const hero = $("section.lc-main-poster").first();
  const out = { hero: { text: lines(hero), image: img(bgOf(hero), "hero"), cta: link(hero.find("a").first()) } };

  // intro, pills, tabs, product grid
  const h1 = $("h1").first();
  const introSec = h1.closest("section, .elementor-top-section");
  const leaf = (re) => $("*").filter((_, e) => $(e).children().length === 0 && re.test($(e).text())).first();
  out.intro = { heading: T(h1), sub: T(leaf(/electric and gas models/i)) };
  const pillRe = /^(build your own|new inventory|pre-?owned.*used|compare all)/i;
  out.pills = [...new Map($("a").filter((_, a) => pillRe.test(T(a))).map((_, a) => link(a)).get().map((l) => [l.text, l])).values()];
  const tabsRoot = $(".elementor-widget-tabs").first();
  out.tabs = uniq(tabsRoot.find(".elementor-tab-desktop-title").map((_, t) => T(t)).get());
  const cardOf = (w) => {
    const $w = $(w);
    const a = $w.find("a[href*='/product/']").first();
    const href = a.attr("href") || "";
    return {
      name: T($w.find(".elementor-image-box-title")),
      slug: href ? trimSlashes(pathOf(href)).replace(/^product\//, "") : null,
      href: href ? pathOf(href) : null,
      lines: $w.find("p.elementor-image-box-description").map((_, p) => T(p)).get().filter((l) => l && !/^by whisper$/i.test(l)),
      image: img(bestImgSrc($, $w.find("img").first()), "cards"),
      alt: $w.find("img").first().attr("alt") || "",
      cta: T($w.find("a.button")),
    };
  };
  const panes = tabsRoot.find(".elementor-tab-content");
  out.tabCards = panes.map((i, p) => ({ tab: out.tabs[i] || `tab-${i}`, cards: $(p).find(".elementor-image-box-wrapper").map((_, w) => cardOf(w)).get() })).get();
  out.cards = out.tabCards[0]?.cards || [];

  // rebate + about
  const about = $("section.about-us-with-cta").first();
  const aboutLines = lines(about);
  out.rebate = {
    eyebrow: aboutLines[0] || "",
    heading: T(about.find("h3").first()),
    cta: link(about.find("a").first()),
    text: aboutLines.slice(0, 3),
  };
  out.about = {
    heading: aboutLines.find((l) => /^about golfcarts/i.test(l)) || "",
    paragraph: txt(about.find("p").filter((_, e) => /premium golf carts designed/i.test($(e).text())).first().text()),
    badge: img(bestImgSrc($, about.find("img").first()), "about"),
    badgeAlt: about.find("img").first().attr("alt") || "",
    cta: link(about.find("a").last()),
    background: img(bgOf(about), "about"),
    text: lines(about),
  };

  // video
  const vid = $("section.elementor-top-section").filter((_, e) => /MotorHead Garage/i.test($(e).text())).first();
  const vSettings = vid.find("[data-settings]").map((_, e) => $(e).attr("data-settings")).get().join(" ");
  out.video = { heading: T(vid.find("*").filter((_, e) => $(e).children().length === 0 && /MotorHead Garage/i.test($(e).text())).first()), youtube: uniq([...ytUrls(vSettings.replace(/\\\//g, "/")), ...ytUrls(vid.html() || "")]) };

  // six banners
  out.banners = $("section.large-image-with-overlaid-text")
    .map((_, s) => {
      const $s = $(s);
      const h2 = $s.find("h2").first();
      const by = T(h2.find(".byMakDaddy"));
      const name = txt(h2.clone().children().remove().end().text());
      const a = $s.find("a.button").last();
      return {
        name,
        by,
        tagline: T($s.find("p").first()),
        cta: link(a),
        slug: trimSlashes(pathOf(a.attr("href") || "/")).replace(/^product\//, ""),
        image: img(bgOf($s) || "", "banners"),
        logo: img(bestImgSrc($, h2.find("img").first()), "banners"),
      };
    })
    .get();

  // outlet finder
  const lf = $("section.location-finder").first();
  out.outletFinder = {
    eyebrow: T(lf.find("p, span").first()),
    heading: T(lf.find("h2").first()),
    text: lines(lf),
    links: lf.find("a").map((_, a) => link(a)).get(),
    background: img(bgOf(lf), "outlets"),
  };

  // FAQs — answers sit in the DOM even when collapsed
  out.faqs = $("details.e-n-accordion-item")
    .map((_, d) => {
      const $d = $(d);
      return { question: T($d.find("summary")), answerHtml: clean($d.children().not("summary").html(), "home", "faq"), answerText: txt($d.children().not("summary").text()) };
    })
    .get();

  // blue financing band (first footer) + legal text, verbatim
  const finFooter = $("footer").filter((_, f) => /60 Months 0% APR/i.test($(f).text())).first();
  const finLines = lines(finFooter);
  out.financing = { heading: finLines[0] || "", legal: txt(finLines.slice(1).join(" ")), links: finFooter.find("a").map((_, a) => link(a)).get() };

  // brand assets and icons
  const chrome = (el, name) => {
    const $e = $(el);
    return {
      text: lines($e),
      links: $e.find("a").map((_, a) => ({ ...link(a), aria: $(a).attr("aria-label") || null })).get().filter((l) => l.href || l.text),
      images: $e.find("img").map((_, i) => ({ src: img(bestImgSrc($, i), name), alt: $(i).attr("alt") || "" })).get(),
      svgIcons: $e.find("svg").map((_, s) => ({ parentHref: $(s).closest("a").attr("href") || null, aria: $(s).closest("a").attr("aria-label") || null, svg: $.html(s) })).get(),
      iconFonts: $e.find("i[class*='fa-']").map((_, s) => ({ cls: $(s).attr("class"), label: T($(s).find(".sr-only")) || null, parentHref: $(s).closest("a").attr("href") || null })).get(),
    };
  };
  out.header = chrome($("header").first(), "header");
  const mainFooter = $("footer").not(finFooter).first();
  out.footer = chrome(mainFooter.length ? mainFooter : $("footer").last(), "footer");
  out.footer.copyright = T($("p.copyright").first());

  // announcement bar + pop-ups present in the DOM
  out.announcement = { text: txt($(".timer-sale-banner-wrapper").first().text().replace(/×/g, "")), links: $(".timer-sale-banner-wrapper a").map((_, a) => link(a)).get() };
  out.popups = $("[id^='pum-']")
    .map((_, e) => ({ id: e.attribs.id, heading: T($(e).find("h1,h2,h3").first()), text: lines($(e)).slice(0, 12), hasForm: $(e).find("form").length > 0 }))
    .get()
    .filter((p) => p.text.length > 1);
  out.seo = { title: txt($("title").text()), description: $('meta[name="description"]').attr("content") || "" };

  // shared brand assets seen on a cart product page (secure-checkout card logos, badges…)
  try {
    const w5 = cheerio.load(await getCached(`${ORIGIN}/product/w5/`));
    const sel = w5(".summary img, .lpi-ctm-summary img, .product-details img");
    out.productPageAssets = sel.map((_, i) => ({ src: img(bestImgSrc(w5, i), "product-ui"), alt: w5(i).attr("alt") || "", context: w5(i).parent().attr("class") || "" })).get().filter((x) => x.src);
  } catch (e) {
    warn(`product-page brand assets: ${e.message}`);
  }
  return out;
}

/* ───────────────────────── browser pass ───────────────────────── */
async function browserPass({ cartSlugs, templates }) {
  const { chromium } = await import("playwright-core");
  const exe = [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  ].find((p) => fs.existsSync(p));
  if (!exe) {
    warn("no Chrome/Edge found: rendered price blocks and screenshots skipped");
    return { rendered: {} };
  }
  const browser = await chromium.launch({ executablePath: exe, headless: true });
  const rendered = {};
  try {
    const ctx = await browser.newContext({ userAgent: `${UA} (headless)`, viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.route(/\/(cart|checkout|my-account)(\/|\?|$)/, (r) => r.abort()); // never hit commerce routes
    const open = async (url) => {
      await new Promise((r) => setTimeout(r, GAP_MS));
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
      await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
    };
    if (want("products")) {
      for (const slug of cartSlugs.slice(0, LIMIT)) {
        try {
          await open(`${ORIGIN}/product/${slug}/`);
          rendered[slug] = await page.evaluate(() => {
            const s = document.querySelector(".summary") || document.querySelector(".product-details");
            const t = (s?.innerText || "").split("\n").map((x) => x.trim()).filter(Boolean);
            const all = document.body.innerText;
            const m = all.match(/(\d(?:\.\d)?)\s*(?:\(|·|•|-)?\s*(\d[\d,]*)\s*reviews?/i);
            return { lines: t, rating: m ? Number(m[1]) : null, reviewCount: m ? Number(m[2].replace(/,/g, "")) : null };
          });
        } catch (e) {
          fail(`rendered ${slug}`, e.message);
        }
      }
    }
    if (!args["no-shots"] && want("shots")) {
      for (const [name, pth] of templates) {
        for (const w of [390, 768, 1440]) {
          try {
            await page.setViewportSize({ width: w, height: 900 });
            await open(abs(pth));
            await page.evaluate(async () => {
              for (let y = 0; y < document.body.scrollHeight; y += 600) {
                window.scrollTo(0, y);
                await new Promise((r) => setTimeout(r, 120));
              }
              window.scrollTo(0, 0);
            });
            await page.waitForTimeout(600);
            await page.screenshot({ path: path.join(REF, `${name}-${w}.png`), fullPage: true });
          } catch (e) {
            fail(`screenshot ${name}@${w}`, e.message);
          }
        }
        console.log(`  shots: ${name}`);
      }
    }
  } finally {
    await browser.close();
  }
  return { rendered };
}

/* ───────────────────────── main ───────────────────────── */
async function main() {
  const t0 = Date.now();
  console.log("sitemaps…");
  const sm = {};
  for (const n of ["page", "post", "product", "locations", "product_cat"]) sm[n] = await sitemap(n);
  const counts = { sitemaps: Object.fromEntries(Object.entries(sm).map(([k, v]) => [k, v.length])) };
  console.log(counts.sitemaps);

  const out = {};
  if (want("home")) {
    console.log("home…");
    try {
      out.home = await crawlHome();
      writeJson("home.json", out.home);
    } catch (e) {
      fail("home", e.message);
    }
  }

  if (want("pages")) {
    console.log("pages…");
    out.pages = await crawlPages(sm.page);
    writeJson("pages.json", out.pages);
  }
  if (want("posts")) {
    console.log("posts…");
    out.posts = await crawlPosts(sm.post);
    writeJson("posts.json", out.posts);
  }
  let rendered = {};
  if (want("products")) {
    console.log("products…");
    const catList = await restAll("product_cat", "&_fields=id,slug,name");
    const catNames = new Map(catList.map((c) => [c.slug, decode(c.name)]));
    const urls = sm.product.filter((u) => /\/product\/[^/]+\/?$/.test(u)).slice(0, LIMIT);
    const nonProduct = sm.product.filter((u) => !/\/product\/[^/]+\/?$/.test(u));
    if (nonProduct.length) report.notes.push(`product-sitemap entries that are not /product/<slug>/: ${nonProduct.map(pathOf).join(", ")}`);
    out.products = [];
    for (const u of urls) {
      try {
        const slug = trimSlashes(pathOf(u)).replace(/^product\//, "");
        let rest = null;
        try {
          rest = (await getJson(`${ORIGIN}/wp-json/wp/v2/product?slug=${slug}&_fields=id,title,content,yoast_head_json`))[0] || null;
        } catch { /* optional */ }
        out.products.push(await parseProduct(u, catNames, rest));
        if (out.products.length % 10 === 0) console.log(`  products ${out.products.length}/${urls.length}`);
      } catch (e) {
        fail(`product ${u}`, e.message);
      }
    }
    out.categories = catList.map((c) => ({ slug: c.slug, name: decode(c.name) }));
  }
  if (want("locations")) {
    console.log("locations…");
    out.locations = [];
    for (const u of sm.locations.slice(0, LIMIT)) {
      try {
        out.locations.push(await parseLocation(u));
      } catch (e) {
        fail(`location ${u}`, e.message);
      }
    }
    for (const st of out.locations.filter((l) => l.kind === "state")) {
      st.children = out.locations.filter((l) => l.kind === "city" && l.stateSlug === st.stateSlug).map((l) => ({ name: l.name, url: l.url }));
    }
    writeJson("locations.json", out.locations);
  }
  // browser pass: rendered price blocks for carts + reference screenshots
  if (!args["no-browser"]) {
    const cachedR = fs.existsSync(path.join(CACHE, "rendered.json")) ? JSON.parse(fs.readFileSync(path.join(CACHE, "rendered.json"), "utf8")) : {};
    const carts = (out.products || []).filter((p) => p.kind === "cart" && !(args["missing-only"] && cachedR[p.slug])).map((p) => p.slug);
    const firstOf = (arr, f) => arr?.find(f);
    const templates = [
      ["home", "/"],
      ["product-cart", "/product/w5/"],
      ["product-accessory", out.products ? `/product/${firstOf(out.products, (p) => p.kind === "accessory")?.slug}/` : "/product/rear-seat-cupholders-black-pair/"],
      ["blog-index", "/blog/"],
      ["blog-post", out.posts?.[0] ? `/${out.posts[0].slug}/` : "/how-to-winterize-and-store-your-golf-cart/"],
      ["locations-index", "/locations/"],
      ["locations-state", "/locations/colorado/"],
      ["locations-city", "/locations/arkansas/fort-smith/"],
      ["series-listing", "/performance-series/"],
      ["shop-all", "/shop-all/"],
      ["compare", "/compare-golf-carts/"],
      ["accessories-category", "/golf-cart-accessories/"],
      ["content-about", "/about-us/"],
      ["content-financing", "/financing/"],
      ["content-contact", "/contact-us/"],
      ["content-legal", "/privacy-policy/"],
    ];
    try {
      const only = args.shots ? String(args.shots).split(",") : null;
      ({ rendered } = await browserPass({ cartSlugs: carts, templates: only ? templates.filter(([n]) => only.includes(n)) : templates }));
    } catch (e) {
      fail("browser pass", e.message);
    }
  }

  const renderedCache = path.join(CACHE, "rendered.json");
  if (fs.existsSync(renderedCache)) rendered = { ...JSON.parse(fs.readFileSync(renderedCache, "utf8")), ...rendered }; // fresh values win, old ones fill gaps
  if (Object.keys(rendered).length) fs.writeFileSync(renderedCache, JSON.stringify(rendered));
  if (out.products) {
    for (const p of out.products) {
      const r = rendered[p.slug];
      if (r?.lines?.length) {
        p.priceBlock = r.lines; // verbatim, as rendered (JS-populated blocks included)
        p.promo = r.lines.filter((l) => /sale|clearance|event|ends|off\b|rebate|coupon|0%|save/i.test(l));
        p.prices.amountsInBlock = [...new Set((r.lines.join(" ").match(/\$[\d,]+(?:\.\d\d)?/g) || []).map(money))];
        if (r.rating && !p.rating) p.rating = r.rating;
        if (r.reviewCount && !p.reviewCount) p.reviewCount = r.reviewCount;
      }
    }
    writeJson("products.json", out.products);
  }

  // images
  let imgStats = null;
  if (!args["no-images"]) {
    console.log(`images: ${mediaPlan.size} planned…`);
    imgStats = await downloadAll();
  }

  /* report */
  const c = {
    "cart products": out.products?.filter((p) => p.kind === "cart").length,
    "accessory products": out.products?.filter((p) => p.kind === "accessory").length,
    posts: out.posts?.length,
    pages: out.pages?.length,
    "locations (all)": out.locations?.length,
    "locations: city stores": out.locations?.filter((l) => l.kind === "city").length,
    "locations: state pages": out.locations?.filter((l) => l.kind === "state").length,
    "locations: index": out.locations?.filter((l) => l.kind === "index").length,
  };
  const cityIncomplete = out.locations?.filter((l) => l.kind === "city" && (!l.address || !l.phone || l.lat == null)).map((l) => l.slug) || [];
  const cartIncomplete = out.products?.filter((p) => p.kind === "cart" && (!p.options.length || !p.images.length)).map((p) => p.slug) || [];
  const md = [
    `# Crawl report`,
    ``,
    `Run: ${new Date().toISOString()} · ${Math.round((Date.now() - t0) / 1000)}s · args: ${process.argv.slice(2).join(" ") || "(none)"}`,
    ``,
    `## Counts`,
    `| Item | Count | Target |`,
    `|---|---|---|`,
    `| Cart products | ${c["cart products"] ?? "–"} | ≥15 |`,
    `| Accessory products | ${c["accessory products"] ?? "–"} | – |`,
    `| Posts | ${c.posts ?? "–"} | ≥60 |`,
    `| Pages | ${c.pages ?? "–"} | – |`,
    `| Location entries (all kinds) | ${c["locations (all)"] ?? "–"} | ≥140 |`,
    `|   city stores | ${c["locations: city stores"] ?? "–"} | – |`,
    `|   state pages | ${c["locations: state pages"] ?? "–"} | – |`,
    `|   index | ${c["locations: index"] ?? "–"} | – |`,
    `| FAQs on home | ${out.home?.faqs?.length ?? "–"} | 10 |`,
    `| Home banners | ${out.home?.banners?.length ?? "–"} | 6 |`,
    `| Home grid cards | ${out.home?.cards?.length ?? "–"} | 15–16 |`,
    ``,
    `Sitemap URL counts: ${JSON.stringify(counts.sitemaps)}`,
    ``,
    `## Images`,
    imgStats ? `Planned ${imgStats.total} · downloaded ${imgStats.ok} (${(imgStats.bytes / 1e6).toFixed(1)} MB) · already present ${imgStats.skipped} · failed ${imgStats.bad}` : `skipped (--no-images); ${mediaPlan.size} planned`,
    ``,
    `## Data gaps`,
    `- Cart products without options or gallery images: ${cartIncomplete.join(", ") || "none"}`,
    `- City stores missing address/phone/coordinates: ${cityIncomplete.join(", ") || "none"}`,
    `- Cart products with no rendered price block: ${(out.products || []).filter((p) => p.kind === "cart" && !rendered[p.slug]).map((p) => p.slug).join(", ") || "none"}`,
    ``,
    `## Failures (${report.failures.length})`,
    ...(report.failures.length ? report.failures.map((f) => `- ${f}`) : ["none"]),
    ``,
    `## Warnings (${report.warnings.length})`,
    ...(report.warnings.length ? report.warnings.map((f) => `- ${f}`) : ["none"]),
    ``,
    `## Notes`,
    `- GET only; one request per ${GAP_MS} ms; UA \`${UA}\`; no forms submitted; /cart, /checkout, /my-account never requested (also blocked in the browser pass).`,
    `- The browser pass loads each page like a visitor, so the page's own scripts and assets fire their own requests; the crawler itself does not.`,
    ...report.notes.map((n) => `- ${n}`),
    ``,
  ].join("\n");
  fs.writeFileSync(path.join(DATA, "crawl-report.md"), md);
  console.log(md);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
