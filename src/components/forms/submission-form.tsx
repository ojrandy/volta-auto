"use client";

import { useActionState } from "react";
import type { Field } from "@/lib/form-defs";
import { idle, type FormState } from "@/lib/form-state";

const input = "h-11 w-full border border-option-border bg-paper px-3 text-base font-normal focus-visible:outline-2 focus-visible:outline-brand-blue aria-invalid:border-destructive";
const pill =
  "inline-flex min-h-[48px] items-center justify-center rounded-full border border-paper bg-pill px-8 font-bold text-paper uppercase shadow-[0_4px_10px_rgba(0,0,0,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue disabled:opacity-60";

export function SubmissionForm({ id, action, fields, submit, defaults }: { defaults?: Record<string, string>; id: string; action: (prev: FormState, data: FormData) => Promise<FormState>; fields: readonly Field[]; submit: string }) {
  const [state, formAction, pending] = useActionState(action, idle);

  if (state.status === "success") {
    return (
      <p role="status" className="border border-option-border bg-outlet-bg p-6 text-lg font-bold">
        {state.message}
      </p>
    );
  }
  const err = state.status === "error" ? state : null;

  return (
    <form action={formAction} noValidate className="grid gap-4 md:grid-cols-2" aria-describedby={err ? `${id}-error` : undefined}>
      {fields.map((f) => {
        const msg = err?.fields?.[f.name];
        const fid = `${id}-${f.name}`;
        const common = { id: fid, name: f.name, defaultValue: err?.values?.[f.name] ?? defaults?.[f.name] ?? "", required: f.required, autoComplete: f.autoComplete, "aria-invalid": Boolean(msg), "aria-describedby": msg ? `${fid}-err` : undefined };
        return (
          <div key={f.name} className={f.half ? "" : "md:col-span-2"}>
            <label htmlFor={fid} className="mb-1 block text-sm font-bold">
              {f.label}
              {f.required && <span aria-hidden> *</span>}
            </label>
            {f.type === "textarea" ? (
              <textarea {...common} rows={5} className={`${input} h-auto py-2`} />
            ) : f.type === "select" ? (
              <select {...common} className={input}>
                <option value="">Select…</option>
                {f.options?.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <input {...common} type={f.type ?? "text"} className={input} />
            )}
            {msg && (
              <p id={`${fid}-err`} role="alert" className="mt-1 text-sm text-destructive">
                {msg}
              </p>
            )}
          </div>
        );
      })}
      {/* Honeypot: hidden from people and assistive tech, bots fill it. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      {err && (
        <p id={`${id}-error`} role="alert" className="text-sm font-bold text-destructive md:col-span-2">
          {err.message}
        </p>
      )}
      <div className="md:col-span-2">
        <button type="submit" disabled={pending} className={pill}>
          {pending ? "Sending…" : submit}
        </button>
      </div>
    </form>
  );
}
