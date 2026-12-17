"use client";

/** The cart lives in the visitor's browser; the server re-prices every line at checkout. */
import { useSyncExternalStore } from "react";
import type { Selection } from "./catalog-types";

export type CartLine = {
  key: string;
  slug: string;
  name: string;
  image: string | null;
  /** for display only, coupon already taken off */
  unitPrice: number;
  quantity: number;
  oneOff: boolean;
  selection: Selection;
  salesperson?: string;
  summary: string[];
};

const KEY = "cart-v1";
const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let lines: CartLine[] | null = null;
let drawerOpen = false;

const emit = () => listeners.forEach((l) => l());

function read(): CartLine[] {
  if (lines) return lines;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]") as unknown;
    lines = Array.isArray(raw) ? (raw as CartLine[]) : [];
  } catch {
    lines = [];
  }
  return lines;
}

function write(next: CartLine[]) {
  lines = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // private mode: the cart lasts for this visit
  }
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  // another tab changed the cart
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    lines = null;
    cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export const useDrawerOpen = () => useSyncExternalStore(subscribe, () => drawerOpen, () => false);
/** False during the server render and hydration, so an unread cart is not shown as empty. */
export const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);

export const cartCount = (l: CartLine[]) => l.reduce((n, x) => n + x.quantity, 0);
export const cartTotal = (l: CartLine[]) => l.reduce((n, x) => n + x.unitPrice * x.quantity, 0);

export function setDrawer(open: boolean) {
  drawerOpen = open;
  emit();
}

export function addLine(line: CartLine) {
  const cur = read();
  const found = cur.find((x) => x.key === line.key);
  if (!found) return write([...cur, line]);
  write(cur.map((x) => (x.key === line.key ? { ...line, quantity: line.oneOff ? 1 : Math.min(20, x.quantity + line.quantity) } : x)));
}

export const setQuantity = (key: string, quantity: number) => write(read().map((x) => (x.key === key ? { ...x, quantity: Math.min(20, Math.max(1, quantity)) } : x)));
export const removeLine = (key: string) => write(read().filter((x) => x.key !== key));
export const clearCart = () => write([]);

/** A copy of the product photo arcs into the header cart icon. Skipped when the visitor asks for reduced motion. */
export async function flyToCart(source: Element | null) {
  const target = document.querySelector<HTMLElement>("[data-cart-target]");
  if (!source || !target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  // Start from the part of the photo that is on screen.
  const size = Math.min(220, from.width || 220);
  const startX = from.left + from.width / 2 - size / 2;
  const startY = Math.min(Math.max(from.top + from.height / 2 - size / 2, 80), window.innerHeight - size);
  const dx = to.left + to.width / 2 - (startX + size / 2);
  const dy = to.top + to.height / 2 - (startY + size / 2);

  const ghost = document.createElement("div");
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, { position: "fixed", left: `${startX}px`, top: `${startY}px`, width: `${size}px`, height: `${size}px`, zIndex: "60", pointerEvents: "none", borderRadius: "16px", overflow: "hidden", background: "var(--color-paper)", boxShadow: "0 12px 32px rgba(0,0,0,0.3)" });
  if (source instanceof HTMLImageElement) {
    const img = document.createElement("img");
    img.src = source.currentSrc || source.src;
    img.alt = "";
    Object.assign(img.style, { width: "100%", height: "100%", objectFit: "cover" });
    ghost.append(img);
  }
  document.body.append(ghost);

  const flight = ghost.animate(
    [
      { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1, borderRadius: "16px" },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 120}px) scale(0.6) rotate(-8deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.08) rotate(12deg)`, opacity: 0.6, borderRadius: "999px" },
    ],
    { duration: 800, easing: "cubic-bezier(0.5, 0, 0.2, 1)", fill: "forwards" },
  );
  // A hidden tab never finishes the animation; do not leave the shopper waiting.
  await Promise.race([flight.finished.catch(() => undefined), new Promise((r) => setTimeout(r, 1200))]);
  ghost.remove();
  target.animate([{ transform: "scale(1)" }, { transform: "scale(1.45)" }, { transform: "scale(0.92)" }, { transform: "scale(1)" }], { duration: 450, easing: "ease-out" });
}
