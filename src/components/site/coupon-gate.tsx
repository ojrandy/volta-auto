"use client";

import { useSyncExternalStore } from "react";
import { couponsActive } from "@/lib/coupons";

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 60_000);
  return () => clearInterval(id);
}

/** Checked in the browser so cached pages still switch off on time; the server render assumes active. */
export function useCouponsActive() {
  return useSyncExternalStore(subscribe, couponsActive, () => true);
}

export function CouponOnly({ children, fallback = null }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  return useCouponsActive() ? children : fallback;
}
