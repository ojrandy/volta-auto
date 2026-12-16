import "server-only";
import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { limited } from "@/server/rate-limit";

const credentials = z.object({ email: z.email().max(200), password: z.string().min(1).max(200) });

// Compared when the email is unknown so a miss takes as long as a hit.
const DUMMY_HASH = "$2b$12$185Kl4NoBZNPVRuWWCb2FOk9FYutewZPbYmc9W2X4sHgSPuoQH9EK";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  pages: { signIn: "/admin/login/" },
  providers: [
    Credentials({
      async authorize(raw) {
        if (await limited("login", 8, 15 * 60_000)) return null;
        const parsed = credentials.safeParse(raw);
        if (!parsed.success) return null;
        const { db } = await import("@/lib/db");
        const user = await db.adminUser.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
        const ok = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
        return user && ok ? { id: user.id, email: user.email } : null;
      },
    }),
  ],
});
