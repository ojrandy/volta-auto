import Image from "next/image";

/** Photo banner with scroll parallax, used by the shop hub and category pages. */
export function PageHero({ image, title, text }: { image: string; title: string; text: string }) {
  return (
    <section className="relative flex h-[320px] items-center overflow-clip bg-ink text-center text-paper md:h-[420px]">
      <div className="parallax-band absolute inset-0">
        <Image src={image} alt="" fill priority sizes="100vw" className="object-cover" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-ink/55" />
      <div className="relative mx-auto max-w-[900px] px-5">
        <h1 className="text-[36px] leading-[1.15] font-black uppercase md:text-[56px]">{title}</h1>
        <p className="mt-3 text-base leading-6 md:text-xl md:leading-8">{text}</p>
      </div>
    </section>
  );
}
