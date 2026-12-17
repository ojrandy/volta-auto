"use client";

import { createContext, useActionState, useContext, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { idle, type FormState } from "@/lib/form-state";

const StateCtx = createContext<FormState>(idle);

/**
 * `<form>` bound to a Server Action; shows the result and keeps what was typed when validation fails.
 * With `side`, it uses the two-column editor: fields on the left, a "Publish" box on the right.
 */
export function FormShell({ action, children, side, submit = "Save" }: { action: (prev: FormState, fd: FormData) => Promise<FormState>; children: ReactNode; side?: ReactNode; submit?: string }) {
  const [state, formAction, pending] = useActionState(action, idle);
  const button = <Button type="submit" disabled={pending} className="h-9 px-4">{pending ? "Saving…" : submit}</Button>;
  const message = state.status !== "idle" && (
    <p role="status" className={state.status === "error" ? "text-sm font-medium text-destructive" : "text-sm font-medium text-success"}>{state.message}</p>
  );
  return (
    <StateCtx.Provider value={state}>
      {side === undefined ? (
        <form action={formAction} className="space-y-4">
          {children}
          <div className="flex flex-wrap items-center gap-4">{button}{message}</div>
        </form>
      ) : (
        <form action={formAction} className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0 space-y-4">{children}</div>
          <div className="xl:sticky xl:top-16">
            <Section title="Publish">
              {side}
              <div className="-mx-4 -mb-4 flex flex-wrap items-center justify-end gap-3 border-t bg-muted/60 px-4 py-3">{message}{button}</div>
            </Section>
          </div>
        </form>
      )}
    </StateCtx.Provider>
  );
}

function useField(name: string, fallback: string | undefined) {
  const s = useContext(StateCtx);
  const error = s.status === "error" ? s.fields?.[name] : undefined;
  const typed = s.status === "error" ? s.values?.[name] : undefined;
  return { error, value: typed ?? fallback };
}

type Common = { name: string; label: string; hint?: string; error?: string };
function Wrap({ name, label, hint, error, children }: Common & { children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p id={`${name}-error`} className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function TextField({ name, label, hint, defaultValue, ...rest }: Common & { defaultValue?: string | number | null } & Omit<ComponentProps<typeof Input>, "defaultValue" | "name">) {
  const f = useField(name, defaultValue == null ? "" : String(defaultValue));
  return (
    <Wrap name={name} label={label} hint={hint} error={f.error}>
      <Input id={name} name={name} defaultValue={f.value} aria-invalid={f.error ? true : undefined} aria-describedby={f.error ? `${name}-error` : undefined} {...rest} />
    </Wrap>
  );
}

export function AreaField({ name, label, hint, defaultValue, ...rest }: Common & { defaultValue?: string | null } & Omit<ComponentProps<typeof Textarea>, "defaultValue" | "name">) {
  const f = useField(name, defaultValue ?? "");
  return (
    <Wrap name={name} label={label} hint={hint} error={f.error}>
      <Textarea id={name} name={name} defaultValue={f.value} aria-invalid={f.error ? true : undefined} aria-describedby={f.error ? `${name}-error` : undefined} {...rest} />
    </Wrap>
  );
}

export function SelectField({ name, label, hint, defaultValue, options }: Common & { defaultValue?: string | null; options: { value: string; label: string }[] }) {
  const f = useField(name, defaultValue ?? "");
  return (
    <Wrap name={name} label={label} hint={hint} error={f.error}>
      <NativeSelect id={name} name={name} defaultValue={f.value} aria-invalid={f.error ? true : undefined}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </NativeSelect>
    </Wrap>
  );
}

export function SwitchField({ name, label, hint, defaultChecked }: { name: string; label: string; hint?: string; defaultChecked?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <Switch id={name} name={name} defaultChecked={defaultChecked} className="mt-0.5" />
      <div className="space-y-1">
        <Label htmlFor={name}>{label}</Label>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}

/** A WordPress "meta box": bordered panel with its own title bar. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 rounded border bg-card">
      <legend className="font-display float-left w-full border-b px-4 py-2.5 text-[15px] font-semibold">{title}</legend>
      <div className="clear-both space-y-4 p-4">{children}</div>
    </fieldset>
  );
}
