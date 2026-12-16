"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UploadButton } from "@/components/admin/upload-button";

export type Img = { url: string; alt: string };

const Thumb = ({ url, alt }: Img) => <Image src={url} alt={alt} width={64} height={64} unoptimized className="size-16 shrink-0 rounded-md border bg-muted object-cover" />;

/** One image (post cover). Posts the URL, or an empty string when removed. */
export function ImageField({ name, label, initial }: { name: string; label: string; initial: string | null }) {
  const [url, setUrl] = useState(initial ?? "");
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <input type="hidden" name={name} value={url} />
      <div className="flex items-center gap-3">
        {url ? <Thumb url={url} alt="" /> : <div className="grid size-16 place-items-center rounded-md border text-xs text-muted-foreground">None</div>}
        <UploadButton onUploaded={setUrl} label={url ? "Replace image" : "Upload image"} />
        {url && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setUrl("")}>Remove</Button>
        )}
      </div>
    </div>
  );
}

/** Ordered list of product images with alt text. Posts the list as JSON in a hidden field. */
export function ImageListField({ name, label, initial }: { name: string; label: string; initial: Img[] }) {
  const [items, setItems] = useState<Img[]>(initial);
  const move = (i: number, d: -1 | 1) =>
    setItems((cur) => {
      const next = [...cur];
      const j = i + d;
      if (j < 0 || j >= next.length) return cur;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{label}</p>
      <input type="hidden" name={name} value={JSON.stringify(items)} />
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={`${it.url}-${i}`} className="flex items-center gap-3 rounded-lg border p-2">
            <Thumb url={it.url} alt={it.alt} />
            <Input aria-label={`Alt text for image ${i + 1}`} placeholder="Describe the image (alt text)" value={it.alt} onChange={(e) => setItems((cur) => cur.map((x, k) => (k === i ? { ...x, alt: e.target.value } : x)))} />
            <div className="flex shrink-0 gap-1">
              <Button type="button" variant="ghost" size="icon-sm" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp /></Button>
              <Button type="button" variant="ghost" size="icon-sm" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown /></Button>
              <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove image" onClick={() => setItems((cur) => cur.filter((_, k) => k !== i))}><Trash2 /></Button>
            </div>
          </li>
        ))}
        {items.length === 0 && <li className="text-sm text-muted-foreground">No images yet.</li>}
      </ul>
      <UploadButton multiple label="Upload images" onUploaded={(url) => setItems((cur) => [...cur, { url, alt: "" }])} />
    </div>
  );
}
