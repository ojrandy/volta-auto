import { SITE_NAME } from "@/lib/brand";
import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "@/components/admin/login-form";
import { Speedometer } from "@/components/admin/speedometer";

export const metadata: Metadata = { title: `Sign in · ${SITE_NAME}`, robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <div className="admin grid min-h-screen place-items-center p-4">
      <main className="w-full max-w-sm overflow-hidden rounded border bg-card shadow-lg">
        <div className="border-b-4 border-primary bg-admin-bar px-6 pt-4 pb-5">
          <Speedometer className="h-36 w-full" />
          <Image src="/images/brand/logo.png" alt={SITE_NAME} width={1751} height={851} priority className="mx-auto h-auto w-56" />
        </div>
        <div className="space-y-4 p-6">
          <h1 className="text-xl font-bold">Sign in to the dashboard</h1>
          <LoginForm />
        </div>
      </main>
    </div>
  );
}
