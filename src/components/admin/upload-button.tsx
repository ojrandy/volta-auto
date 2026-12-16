"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { uploadImage } from "@/server/actions/admin/upload";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX = 5 * 1024 * 1024;

/** Picks one or more images and uploads them one by one. Type and size are checked here for speed and again on the server. */
export function UploadButton({ onUploaded, multiple = false, label = "Upload image" }: { onUploaded: (url: string) => void; multiple?: boolean; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onChange(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    for (const file of Array.from(files)) {
      if (!TYPES.includes(file.type)) {
        setError(`${file.name}: only JPG, PNG or WebP.`);
        continue;
      }
      if (file.size > MAX) {
        setError(`${file.name}: larger than 5 MB.`);
        continue;
      }
      const fd = new FormData();
      fd.set("file", file);
      const res = await uploadImage(fd);
      if (res.ok) onUploaded(res.url);
      else setError(`${file.name}: ${res.error}`);
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  }

  return (
    <div className="space-y-1">
      <input ref={input} type="file" accept={TYPES.join(",")} multiple={multiple} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => onChange(e.target.files)} />
      <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? "Uploading…" : label}
      </Button>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
