import "server-only";
import sanitize from "sanitize-html";

/** Allow-list for crawled / editor HTML (CLAUDE.md rule 9). No scripts, iframes, forms, inline styles or event handlers. */
const options: sanitize.IOptions = {
  allowedTags: [
    "h1", "h2", "h3", "h4", "h5", "h6", "p", "br", "hr", "a", "strong", "b", "em", "i", "u", "ul", "ol", "li",
    "blockquote", "figure", "figcaption", "img", "table", "thead", "tbody", "tr", "th", "td", "span", "div", "sup", "sub",
  ],
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "width", "height", "loading"],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https"] },
  transformTags: {
    a: (tag, attribs) => {
      const external = /^https?:\/\//.test(attribs.href ?? "");
      return { tagName: "a", attribs: external ? { ...attribs, rel: "noopener noreferrer" } : attribs };
    },
  },
};

export const clean = (html: string): string => sanitize(html, options);
