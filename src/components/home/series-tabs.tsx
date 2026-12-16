"use client";

import { Tabs } from "radix-ui";

type Props = { tabs: { label: string; content: React.ReactNode }[] };

/**
 * One Tabs tree for every width, so the card list is rendered once.
 * ≥768px: a tab strip above the active panel.
 * <768px: the live site stacks the series as a ruled list with the active panel under its own heading;
 * the list wrapper is `display: contents` and each trigger/panel gets a flex `order` so they interleave.
 */
export function SeriesTabs({ tabs }: Props) {
  return (
    <Tabs.Root defaultValue={tabs[0].label} className="mx-auto mt-[42px] flex max-w-[1280px] flex-col px-[30px] md:mt-0 md:block md:px-0">
      <Tabs.List aria-label="Golf cart series" className="contents md:mx-auto md:mt-[42px] md:flex md:max-w-[1280px] md:flex-row md:flex-nowrap md:justify-center md:px-4">
        {tabs.map((t, i) => (
          <Tabs.Trigger
            key={t.label}
            value={t.label}
            style={{ order: i * 2 }}
            className="flex h-[45px] w-full items-center border-b border-ink px-[10px] text-left font-tab text-tab font-semibold text-tab-muted uppercase last:border-b-0 focus-visible:outline-2 focus-visible:outline-brand-blue data-[state=active]:text-ink md:block md:h-auto md:w-auto md:border-b-0 md:border-l md:border-tab-muted md:px-3 md:py-[20.5px] md:text-center md:first:border-l-0 lg:px-[25px]"
          >
            {t.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map((t, i) => (
        <Tabs.Content key={t.label} value={t.label} style={{ order: i * 2 + 1 }} className="tab-panel py-6 md:mx-auto md:mt-[41px] md:max-w-[1280px] md:px-4 md:py-0">
          {t.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
