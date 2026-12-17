"use client";

import { useActionState } from "react";
import { idle } from "@/lib/form-state";
import { uploadReceipt } from "@/server/actions/orders";

/** Customer receipt upload on the private order page. */
export function ProofForm({ id, token, amount }: { id: string; token: string; amount: number }) {
  const [state, action, pending] = useActionState(uploadReceipt, idle);
  if (state.status === "success") return <p role="status" className="font-semibold text-clearance-green">{state.message}</p>;
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="token" value={token} />
      <label className="grid gap-1 text-sm font-medium">
        Amount you paid (US dollars)
        <input name="amount" type="number" min={1} step={1} inputMode="numeric" defaultValue={amount} required className="h-11 border border-option-border px-3 font-normal" />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Photo or screenshot of your receipt (JPG, PNG, WebP or PDF, up to 4 MB)
        <input name="receipt" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required className="border border-option-border p-2 font-normal" />
      </label>
      {state.status === "error" && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="min-h-[52px] rounded-full bg-pill px-8 font-bold text-paper uppercase disabled:opacity-60">
        {pending ? "Uploading…" : "Send receipt"}
      </button>
    </form>
  );
}
