import Image from "next/image";
import { Pill } from "./pill";

type Props = {
  name: string;
  href: string;
  lines: string[];
  image: string;
  alt: string;
  cta: string;
};

export function ProductCard({ name, href, lines, image, alt, cta }: Props) {
  return (
    <li data-reveal="" className="group flex flex-col items-center text-center">
      <Image
        src={image}
        alt={alt || `Whisper ${name} golf cart`}
        width={260}
        height={195}
        sizes="(min-width: 1024px) 260px, (min-width: 640px) 33vw, 50vw"
        className="h-[170px] w-full max-w-[260px] object-contain transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
      />
      <h3 className="mt-[15px] mb-[3px] text-2xl leading-[33px] font-semibold">{name}</h3>
      <p className="text-body leading-6 font-bold text-card-muted">{lines[0]}</p>
      <p className="text-body leading-6 font-bold text-card-muted">{lines[1]}</p>
      <Pill href={href} className="mt-10 max-w-full px-8">
        {cta}
      </Pill>
    </li>
  );
}
