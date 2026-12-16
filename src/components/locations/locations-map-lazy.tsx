"use client";

import dynamic from "next/dynamic";

/** Client-only wrapper so server components can use the map (next/dynamic with ssr:false must live in a client file). */
export const LocationsMapLazy = dynamic(() => import("./locations-map").then((m) => m.LocationsMap), {
  ssr: false,
  loading: () => <div className="h-[200px] w-full bg-outlet-bg md:h-[300px]" aria-hidden />,
});
