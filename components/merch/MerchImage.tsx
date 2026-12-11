import Image from "next/image";

export function MerchImage({
  src,
  alt,
  className,
  priority = false,
  sizes = "100vw",
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const frame = `absolute inset-0 h-full w-full object-cover ${className ?? ""}`;
  if (src.startsWith("http")) {
    return <img src={src} alt={alt} className={frame} />;
  }
  return <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className={frame} />;
}
