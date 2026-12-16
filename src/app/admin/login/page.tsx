import type { Metadata } from "next";
import { BarChart3, Inbox, ShieldCheck, Zap } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Sign in · Voltacrest Admin", robots: { index: false, follow: false } };

const POINTS = [
  { icon: Inbox, title: "One inbox for every lead", text: "Quotes, finance and appointment requests, with status and notes." },
  { icon: BarChart3, title: "Your catalog, always current", text: "Edit prices and posts; the public site updates on save." },
  { icon: ShieldCheck, title: "Private by design", text: "Single admin, hashed password, rate-limited sign-in." },
];

export default function LoginPage() {
  return (
    <div className="admin grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-admin-nav p-12 text-admin-nav-ink lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="pointer-events-none absolute -top-32 -right-32 size-[28rem] rounded-full bg-primary/25 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-24 size-[26rem] rounded-full bg-chart-2/20 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/30"><Zap className="size-5" /></span>
          <span className="text-lg font-semibold tracking-tight">Voltacrest</span>
        </div>
        <div className="relative max-w-md space-y-8">
          <h2 className="text-4xl leading-tight font-semibold tracking-tight">Run the whole storefront from one place.</h2>
          <ul className="space-y-5">
            {POINTS.map((p) => (
              <li key={p.title} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white/8 text-chart-2"><p.icon className="size-5" /></span>
                <span>
                  <span className="block text-sm font-semibold">{p.title}</span>
                  <span className="block text-sm text-admin-nav-muted">{p.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-admin-nav-muted">Golfcarts.com admin console</p>
      </aside>

      <main className="grid place-items-center p-6">
        <div className="w-full max-w-sm space-y-8">
          <div className="flex items-center gap-3 lg:hidden">
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground"><Zap className="size-5" /></span>
            <span className="text-lg font-semibold tracking-tight">Voltacrest</span>
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">Welcome back</h1>
            <p className="text-sm text-muted-foreground">Sign in to manage leads, products and content.</p>
          </div>
          <div className="rounded-2xl border bg-card p-6 shadow-[0_1px_2px_oklch(0.2_0.04_262/0.05),0_12px_32px_-12px_oklch(0.2_0.04_262/0.15)]">
            <LoginForm />
          </div>
        </div>
      </main>
    </div>
  );
}
