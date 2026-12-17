import Image from "next/image";

/** Site logo. Set the height with a class; the width follows. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Image
      src="/images/brand/logo.png"
      alt="Volta Creste Shop: cars, golf cars and car accessories"
      width={288}
      height={140}
      loading="eager"
      className={`logo block w-auto ${className}`}
    />
  );
}
