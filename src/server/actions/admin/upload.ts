"use server";

import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { requireAdmin } from "@/server/admin";

const MAX_BYTES = 5 * 1024 * 1024;

/** The file's real type from its first bytes; the browser-supplied type and file name are not trusted. */
function sniff(b: Uint8Array): { ext: "jpg" | "png" | "webp"; type: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", type: "image/png" };
  const s = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (s(0, 4) === "RIFF" && s(8, 12) === "WEBP") return { ext: "webp", type: "image/webp" };
  return null;
}

export type UploadResult = { ok: true; url: string } | { ok: false; error: string };

/** Admin-only image upload to Vercel Blob: jpg / png / webp, 5 MB max, random file name. */
export async function uploadImage(formData: FormData): Promise<UploadResult> {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose an image." };
  if (file.size > MAX_BYTES) return { ok: false, error: "The image is larger than 5 MB." };
  const kind = sniff(new Uint8Array(await file.slice(0, 16).arrayBuffer()));
  if (!kind) return { ok: false, error: "Only JPG, PNG or WebP images are allowed." };
  if (!process.env.BLOB_READ_WRITE_TOKEN) return { ok: false, error: "Image storage is not configured (BLOB_READ_WRITE_TOKEN)." };
  try {
    const blob = await put(`uploads/${randomUUID()}.${kind.ext}`, file, { access: "public", contentType: kind.type, addRandomSuffix: false });
    return { ok: true, url: blob.url };
  } catch {
    return { ok: false, error: "The upload failed. Try again." };
  }
}
