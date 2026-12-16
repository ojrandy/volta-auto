import Image from "next/image";
import { Pill } from "./pill";

type Props = {
  name: string;
  tagline: string;
  image: string;
  logo: string;
  href: string;
  cta: string;
};

export function Banner({ name, tagline, image, logo, href, cta }: Props) {
  return (
    <section
      aria-label={name}
      className="relative flex h-[788px] [contain-intrinsic-size:auto_788px] [content-visibility:auto] md:[contain-intrinsic-size:auto_820px] lg:[contain-intrinsic-size:auto_912px] items-end justify-center overflow-clip pb-11 text-center text-paper md:h-[820px] lg:h-[912px] lg:pb-[81px]"
    >
      <div className="parallax-band absolute inset-0">
        <Image src={image} alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-black/45" />
      <div className="reveal relative flex flex-col items-center px-4">
        <h2 className="flex flex-col items-center text-[50px] leading-[75px] font-bold lg:text-[80px] lg:leading-[120px]">
          <Image src={logo} alt="Whisper" width={70} height={26} className="h-[26px] w-[70px]" />
          {name}
        </h2>
        <p className="mt-[15px] w-[270px] max-w-full md:w-[542px] lg:w-[623px] text-2xl leading-9 font-semibold lg:text-[28px] lg:leading-[42px]">{tagline}</p>
        <Pill href={href} large variant="outline" className="mt-10 min-h-[62px] min-w-[210px] md:min-w-[224px]">
          {cta}
        </Pill>
      </div>
    </section>
  );
}
