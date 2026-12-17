"use client";

import { Accordion } from "radix-ui";
import { Minus, Plus } from "lucide-react";

type Props = { items: { question: string; answer: React.ReactNode }[] };

export function FaqAccordion({ items }: Props) {
  return (
    <Accordion.Root type="single" collapsible defaultValue="faq-0" className="flex flex-col gap-[10px]">
      {items.map((it, i) => (
        <Accordion.Item key={it.question} value={`faq-${i}`}>
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 bg-faq-row px-[18px] py-[22px] text-left text-body font-bold focus-visible:outline-2 focus-visible:outline-brand-blue">
              {it.question}
              <Plus aria-hidden className="size-4 shrink-0 group-data-[state=open]:hidden" />
              <Minus aria-hidden className="hidden size-4 shrink-0 group-data-[state=open]:block" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="copy border-b border-faq-rule p-5 text-body [&_a]:text-brand-blue [&_a]:underline">
            {it.answer}
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
