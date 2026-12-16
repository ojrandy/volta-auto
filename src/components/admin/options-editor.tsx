"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { UploadButton } from "@/components/admin/upload-button";

/** The crawl's own option shape, stored as-is in Product.options (src/lib/catalog.ts maps it for the page). Unknown keys are kept. */
export type Choice = { label: string; priceDelta: number; swatchImage?: string | null; previewImage?: string | null; [k: string]: unknown };
export type Group = { label: string; type: "radio" | "checkbox" | "text"; required: boolean; swatches?: boolean; choices: Choice[]; [k: string]: unknown };

function reorder<T>(list: T[], i: number, d: -1 | 1): T[] {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/** Configurator editor: option groups, their choices, price deltas, swatch and preview images, order. Posts JSON in a hidden field. */
export function OptionsEditor({ name, initial }: { name: string; initial: Group[] }) {
  const [groups, setGroups] = useState<Group[]>(initial);
  const setGroup = (gi: number, patch: Partial<Group>) => setGroups((g) => g.map((x, i) => (i === gi ? { ...x, ...patch } : x)));
  const setChoice = (gi: number, ci: number, patch: Partial<Choice>) =>
    setGroups((g) => g.map((x, i) => (i === gi ? { ...x, choices: x.choices.map((c, k) => (k === ci ? { ...c, ...patch } : c)) } : x)));

  return (
    <div className="space-y-4">
      <input type="hidden" name={name} value={JSON.stringify(groups)} />
      {groups.length === 0 && <p className="text-sm text-muted-foreground">No options. This product has no configurator.</p>}
      {groups.map((g, gi) => (
        <div key={gi} className="space-y-3 rounded-xl border p-3">
          <div className="grid gap-3 md:grid-cols-[1fr_9rem_auto_auto]">
            <div className="space-y-1.5">
              <Label htmlFor={`g${gi}-label`}>Group name</Label>
              <Input id={`g${gi}-label`} value={g.label} onChange={(e) => setGroup(gi, { label: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`g${gi}-type`}>Type</Label>
              <NativeSelect id={`g${gi}-type`} value={g.type} onChange={(e) => setGroup(gi, { type: e.target.value as Group["type"] })}>
                <option value="radio">Pick one</option>
                <option value="checkbox">Pick several</option>
                <option value="text">Dropdown</option>
              </NativeSelect>
            </div>
            <label className="flex items-end gap-2 pb-1.5 text-sm"><input type="checkbox" checked={g.required} onChange={(e) => setGroup(gi, { required: e.target.checked })} /> Required</label>
            <label className="flex items-end gap-2 pb-1.5 text-sm"><input type="checkbox" checked={Boolean(g.swatches)} onChange={(e) => setGroup(gi, { swatches: e.target.checked })} /> Colour swatches</label>
          </div>

          <ul className="space-y-2">
            {g.choices.map((c, ci) => (
              <li key={ci} className="grid gap-2 rounded-lg bg-muted/40 p-2 md:grid-cols-[1fr_7rem_1fr_1fr_auto]">
                <Input aria-label="Choice label" placeholder="Choice" value={c.label} onChange={(e) => setChoice(gi, ci, { label: e.target.value })} />
                <Input aria-label="Price change in dollars" type="number" step={1} placeholder="+$" value={c.priceDelta} onChange={(e) => setChoice(gi, ci, { priceDelta: Math.trunc(Number(e.target.value) || 0) })} />
                <div className="flex items-center gap-2">
                  <Input aria-label="Swatch image" placeholder="Swatch image" value={c.swatchImage ?? ""} onChange={(e) => setChoice(gi, ci, { swatchImage: e.target.value || null })} />
                  <UploadButton label="Upload" onUploaded={(url) => setChoice(gi, ci, { swatchImage: url })} />
                </div>
                <div className="flex items-center gap-2">
                  <Input aria-label="Preview image" placeholder="Preview image" value={c.previewImage ?? ""} onChange={(e) => setChoice(gi, ci, { previewImage: e.target.value || null })} />
                  <UploadButton label="Upload" onUploaded={(url) => setChoice(gi, ci, { previewImage: url })} />
                </div>
                <div className="flex gap-1">
                  <Button type="button" variant="ghost" size="icon-sm" aria-label="Move choice up" disabled={ci === 0} onClick={() => setGroup(gi, { choices: reorder(g.choices, ci, -1) })}><ArrowUp /></Button>
                  <Button type="button" variant="ghost" size="icon-sm" aria-label="Move choice down" disabled={ci === g.choices.length - 1} onClick={() => setGroup(gi, { choices: reorder(g.choices, ci, 1) })}><ArrowDown /></Button>
                  <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove choice" onClick={() => setGroup(gi, { choices: g.choices.filter((_, k) => k !== ci) })}><Trash2 /></Button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setGroup(gi, { choices: [...g.choices, { label: "", value: "", priceDelta: 0, swatchImage: null, previewImage: null }] })}><Plus /> Add choice</Button>
            <Button type="button" variant="ghost" size="sm" disabled={gi === 0} onClick={() => setGroups((l) => reorder(l, gi, -1))}><ArrowUp /> Group up</Button>
            <Button type="button" variant="ghost" size="sm" disabled={gi === groups.length - 1} onClick={() => setGroups((l) => reorder(l, gi, 1))}><ArrowDown /> Group down</Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setGroups((l) => l.filter((_, k) => k !== gi))}><Trash2 /> Remove group</Button>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => setGroups((l) => [...l, { label: "", type: "radio", required: false, choices: [] }])}><Plus /> Add option group</Button>
      <p className="text-xs text-muted-foreground">Which groups show for Electric, Gas, Lifted or Non-Lifted is decided by the group names (Powertrain, Suspension, “Gas Powertrain …”). Keep those names unchanged.</p>
    </div>
  );
}
