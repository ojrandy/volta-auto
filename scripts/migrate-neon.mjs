// Applies prisma/migrations/*/migration.sql over Neon's WebSocket driver (port 443) for networks that block 5432.
// Run once on an empty database: DATABASE_URL=... node scripts/migrate-neon.mjs
import { readdirSync, readFileSync } from "node:fs";
import { Pool } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const pool = new Pool({ connectionString: url });
const dirs = readdirSync("prisma/migrations", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
for (const d of dirs) {
  console.log("applying", d);
  await pool.query(readFileSync(`prisma/migrations/${d}/migration.sql`, "utf8"));
}
await pool.end();
console.log("done");
