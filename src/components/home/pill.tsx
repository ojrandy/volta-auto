import Link from "next/link";
import { Pointer } from "lucide-react";

type Props = {
  href: string;
  children: React.ReactNode;
  /** dark = gradient pill; outline = transparent with white border (on photos / dark cards) */
  variant?: "dark" | "outline";
  /** 16/24 text (banners, rebate card) instead of the default 15/22.5 */
  large?: boolean;
  className?: string;
};

export function Pill({ href, children, variant = "dark", large, className }: Props) {
  return (
    <Link
      href={href}
      className={[
        "inline-flex min-h-[66px] items-center justify-center gap-2 rounded-full border border-paper px-3 text-center md:px-6 font-bold text-paper uppercase shadow-[0_4px_10px_rgba(0,0,0,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue",
        large ? "text-base leading-6" : "text-pill",
        variant === "dark" ? "bg-pill" : "bg-transparent",
        className,
      ].join(" ")}
    >
      {children}
      <Pointer aria-hidden className="size-[18px] shrink-0" />
    </Link>
  );
}
