import Link from "next/link";

export function Breadcrumb({ trail }: { trail: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mx-auto max-w-[1280px] px-5 py-6 text-base md:px-8 lg:px-8">
      <Link href="/shop-all/">Golf Carts</Link>
      {trail.map((t, i) => (
        <span key={t.label}>
          {" » "}
          {t.href && i < trail.length - 1 ? <Link href={t.href}>{t.label}</Link> : <span aria-current="page">{t.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function PageTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="mx-auto max-w-[1280px] px-5 text-center text-[40px] leading-[1.15] font-extrabold uppercase md:text-[56px] lg:text-[64px]">{children}</h1>;
}
