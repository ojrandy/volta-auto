import { db } from "@/lib/db";
import { requireAdmin } from "@/server/admin";

/** Receipts are private: only a signed-in admin can read them. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await ctx.params;
  const proof = await db.paymentProof.findUnique({ where: { id }, select: { data: true, contentType: true } });
  if (!proof) return new Response("Not found", { status: 404 });
  return new Response(proof.data, {
    headers: {
      "Content-Type": proof.contentType,
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
