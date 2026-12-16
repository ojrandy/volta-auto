"use client";

import { useOptimistic, useTransition } from "react";
import { Switch } from "@/components/ui/switch";

/** Table toggle (published / active). Calls the Server Action straight away and shows the new state while it runs. */
export function PublishSwitch({ id, checked, action, label }: { id: string; checked: boolean; action: (id: string, value: boolean) => Promise<void>; label: string }) {
  const [pending, start] = useTransition();
  const [value, setValue] = useOptimistic(checked);
  return (
    <Switch
      aria-label={label}
      checked={value}
      disabled={pending}
      onCheckedChange={(next) =>
        start(async () => {
          setValue(next);
          await action(id, next);
        })
      }
    />
  );
}
