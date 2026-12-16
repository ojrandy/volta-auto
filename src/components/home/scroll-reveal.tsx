"use client";

import { useEffect } from "react";

/**
 * Plays an entrance animation (globals.css) on every [data-reveal] element as it scrolls into view.
 * Only elements still below the screen are hidden first, so the page reads fine without JavaScript
 * and nothing already visible flashes. Does nothing with "reduce motion".
 */
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-reveal", "in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    const waiting = [...document.querySelectorAll("[data-reveal]")].filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.92);
    for (const el of waiting) {
      el.setAttribute("data-reveal", "wait");
      io.observe(el);
    }
    return () => {
      io.disconnect();
      for (const el of waiting) el.setAttribute("data-reveal", "");
    };
  }, []);
  return null;
}
