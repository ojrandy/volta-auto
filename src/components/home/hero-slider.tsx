"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Children, useEffect, useRef, useState, useSyncExternalStore } from "react";

const DURATION = 7000;
const MOTION = "(prefers-reduced-motion: reduce)";

const subscribe = (cb: () => void) => {
  const m = window.matchMedia(MOTION);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

const control =
  "flex size-11 items-center justify-center rounded-full border border-paper/60 bg-ink/35 text-paper backdrop-blur-sm transition-colors hover:bg-ink/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper";

/**
 * Cross-fading hero. Each child is one full slide. Autoplay stops on hover, keyboard focus, the pause
 * button, a hidden tab and "reduce motion". The parallax itself is CSS (globals.css, .parallax-hero).
 */
export function HeroSlider({ labels, children }: { labels: string[]; children: React.ReactNode }) {
  const slides = Children.toArray(children);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(MOTION).matches, () => false);
  const startX = useRef<number | null>(null);
  const playing = !paused && !held && !reduced;
  const go = (n: number) => setIndex((n + slides.length) % slides.length);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(function next() {
      if (document.hidden) return;
      setIndex((i) => (i + 1) % slides.length);
    }, DURATION);
    const resume = () => {
      if (!document.hidden) setIndex((i) => (i + 1) % slides.length);
    };
    document.addEventListener("visibilitychange", resume);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [index, playing, slides.length]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured offers"
      className="relative h-[560px] touch-pan-y overflow-clip bg-ink md:h-[640px] lg:h-[clamp(560px,calc(100svh-142px),819px)]"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={(e) => setHeld(e.target.matches(":focus-visible"))}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false);
      }}
      onPointerDown={(e) => {
        startX.current = e.pointerType === "mouse" ? null : e.clientX;
      }}
      onPointerUp={(e) => {
        const dx = startX.current == null ? 0 : e.clientX - startX.current;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
        startX.current = null;
      }}
    >
      {slides.map((slide, i) => (
        <div
          key={i}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${slides.length}: ${labels[i]}`}
          inert={i !== index}
          data-active={i === index}
          className="hero-slide absolute inset-0"
        >
          {slide}
        </div>
      ))}

      <div className="absolute inset-x-0 bottom-4 z-10 flex items-center justify-center gap-3 px-4 md:bottom-7">
        <button type="button" aria-label="Previous slide" onClick={() => go(index - 1)} className={`${control} hidden md:flex`}>
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <ul className="flex items-center gap-1">
          {labels.map((label, i) => (
            <li key={label}>
              <button type="button" aria-label={`Show slide ${i + 1}: ${label}`} aria-current={i === index} onClick={() => go(i)} className="group flex h-11 w-12 items-center focus-visible:outline-2 focus-visible:outline-paper">
                <span className="block h-1 w-full overflow-hidden rounded-full bg-paper/40 group-hover:bg-paper/70">
                  {i === index && <span key={`${index}-${playing}`} className={`block h-full bg-paper ${playing ? "hero-progress" : ""}`} style={{ animationDuration: `${DURATION}ms` }} />}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" aria-label="Next slide" onClick={() => go(index + 1)} className={`${control} hidden md:flex`}>
          <ChevronRight aria-hidden className="size-5" />
        </button>
        {!reduced && (
          <button type="button" aria-label={paused ? "Play slides" : "Pause slides"} onClick={() => setPaused(!paused)} className={control}>
            {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
          </button>
        )}
      </div>
    </section>
  );
}
