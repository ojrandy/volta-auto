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

/** `<form>` bound to a Server Action; shows the result and keeps what was typed when validation fails. */
export function FormShell({ action, children, submit = "Save" }: { action: (prev: FormState, fd: FormData) => Promise<FormState>; children: ReactNode; submit?: string }) {
  const [state, formAction, pending] = useActionState(action, idle);
  return (
    <StateCtx.Provider value={state}>
      <form action={formAction} className="space-y-6">
        {children}
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-4 rounded-xl border bg-card/95 px-4 py-3 shadow-lg backdrop-blur">
          <Button type="submit" disabled={pending} className="h-9 px-4">{pending ? "Saving…" : submit}</Button>
          {state.status !== "idle" && (
            <p role="status" className={state.status === "error" ? "text-sm font-medium text-destructive" : "text-sm font-medium text-success"}>{state.message}</p>
          )}
        </div>
      </form>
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

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-4 rounded-xl border bg-card p-5 shadow-[0_1px_2px_oklch(0.2_0.04_262/0.05)] md:p-6">
      <legend className="float-left mb-1 w-full text-sm font-semibold tracking-tight">{title}</legend>
      <div className="clear-both space-y-4">{children}</div>
    </fieldset>
  );
}
