"use client";

import { Tabs } from "radix-ui";
import type { BodyTab } from "@/lib/catalog-types";

/** Description / Features / Colors ... tabs. `html` is sanitized at crawl time (allow-list) and by the dashboard editor. */
export function ProductTabs({ tabs }: { tabs: BodyTab[] }) {
  if (tabs.length === 0) return null;
  return (
    <Tabs.Root defaultValue={tabs[0].title} className="mx-auto mt-10 max-w-[1000px]">
      <Tabs.List aria-label="Product details" className="flex flex-wrap justify-center border-b border-ink">
        {tabs.map((t) => (
          <Tabs.Trigger
            key={t.title}
            value={t.title}
            className="px-5 py-3 text-sm font-medium text-label-muted focus-visible:outline-2 focus-visible:outline-brand-blue data-[state=active]:border-b-2 data-[state=active]:border-ink data-[state=active]:text-ink"
          >
            {t.title}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map((t) => (
        <Tabs.Content
          key={t.title}
          value={t.title}
          className="product-html pt-6 text-base leading-6 [&_a]:underline [&_h3]:mt-4 [&_h3]:text-xl [&_h3]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_p]:mb-4 [&_strong]:font-semibold"
        >
          <div dangerouslySetInnerHTML={{ __html: t.html }} />
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
