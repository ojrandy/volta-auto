"use client";

import { useState } from "react";

type Props = { videoId: string; title: string };

/** Click-to-load: no YouTube request until the visitor presses play. */
export function VideoLoader({ videoId, title }: Props) {
  const [on, setOn] = useState(false);
  return (
    <div className="relative aspect-video w-full bg-black">
      {on ? (
        <iframe
          className="absolute inset-0 size-full"
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setOn(true)}
          aria-label={`Play video: ${title}`}
          className="absolute inset-0 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-paper"
        >
          <span className="flex h-[52px] w-[74px] items-center justify-center rounded-[14px] bg-promo-bar">
            <span className="ml-1 border-y-[11px] border-l-[18px] border-y-transparent border-l-paper" />
          </span>
        </button>
      )}
    </div>
  );
}
