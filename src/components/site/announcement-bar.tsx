"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Pointer, X } from "lucide-react";
import { useCouponsActive } from "@/components/site/coupon-gate";
import type { Announcement } from "@/lib/settings";

const STORAGE_KEY = "announcement-dismissed";
const LETTER_MS = 70;
const REPLAY_MS = 9000;

/** Letters appear one by one (CSS only, so the space is reserved and nothing shifts). */
function TypedTitle({ text }: { text: string }) {
  const [run, setRun] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setRun((r) => r + 1), REPLAY_MS);
    return () => clearInterval(id);
  }, []);

  const words = text.split(" ");
  return (
    <strong className="text-[22px] leading-[22px] font-bold uppercase lg:text-[32px] lg:leading-8">
      <span className="sr-only">{text}</span>
      <span key={run} aria-hidden="true">
        {words.map((word, w) => {
          const start = words.slice(0, w).join(" ").length + (w ? 1 : 0);
          return (
            <span key={w}>
              {w > 0 && " "}
              <span className="inline-block whitespace-nowrap">
                {[...word].map((ch, i) => (
                  <span key={i} className="type-letter" style={{ animationDelay: `${(start + i) * LETTER_MS}ms` }}>
                    {ch}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </strong>
  );
}

function subscribe(onChange: () => void) {
  window.addEventListener("announcement-dismissed", onChange);
  return () => window.removeEventListener("announcement-dismissed", onChange);
}

export function AnnouncementBar({ title, offer, buttonLabel, href }: Announcement) {
  // Server snapshot is "not dismissed", so the bar is in the first HTML; a returning visitor who
  // dismissed it (this browser session) has it removed right after hydration.
  const dismissed = useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem(STORAGE_KEY) === "1",
    () => false,
  );
  const couponsOn = useCouponsActive();
  // The coupon promo ends with the coupons; any other announcement set in the dashboard still shows.
  if (dismissed || (!couponsOn && href.startsWith("/coupon"))) return null;

  function dismiss() {
    sessionStorage.setItem(STORAGE_KEY, "1");
    window.dispatchEvent(new Event("announcement-dismissed"));
  }

  return (
    <div
      role="region"
      aria-label="Announcement"
      className="relative bg-promo-bar text-paper"
    >
      <div className="mx-auto flex min-h-[200px] flex-col items-center justify-center gap-3 px-[45px] py-8 text-center lg:min-h-[57px] lg:flex-row lg:gap-[18px] lg:py-0">
        <TypedTitle text={title} />
        <span className="text-[32px] leading-5 font-bold lg:text-[18px] lg:leading-[27px] lg:mt-[5px]">
          {offer}
        </span>
        <Link
          href={href}
          className="rounded-full bg-promo-btn px-[3px] py-px text-promo-btn leading-[27px] font-bold text-paper shadow-promo-btn focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
        >
          <span className="relative flex h-[38px] items-center rounded-full bg-promo-btn-inner py-[7px] pr-[45px] pl-[25px]">
            {buttonLabel}
            <Pointer className="absolute right-[14px] size-5" aria-hidden="true" />
          </span>
        </Link>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss announcement"
        className="absolute top-0 right-0 flex h-[45px] w-[54px] items-center justify-center text-paper focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-paper"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
