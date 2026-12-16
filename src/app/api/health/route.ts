/** Uptime check: 200 when the database answers, 503 otherwise. No data is returned. */
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    const { db } = await import("@/lib/db");
    await db.$queryRaw`SELECT 1`;
    return Response.json({ ok: true }, { headers });
  } catch {
    return Response.json({ ok: false }, { status: 503, headers });
  }
}
