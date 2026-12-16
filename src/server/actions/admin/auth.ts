"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import type { FormState } from "@/lib/form-state";
import { loginSchema } from "@/lib/validators";

/** One generic message for every failure (wrong password, unknown email, rate limit). */
export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  const generic: FormState = { status: "error", message: "Email or password is incorrect." };
  if (!parsed.success) return generic;
  try {
    await signIn("credentials", { email: parsed.data.email, password: parsed.data.password, redirectTo: "/admin/" });
  } catch (e) {
    if (e instanceof AuthError) return generic;
    throw e; // the redirect after a successful sign-in
  }
  return generic;
}

export async function logout() {
  await signOut({ redirectTo: "/admin/login/" });
}
