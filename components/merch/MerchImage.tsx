import Image from "next/image";

export function isStudioSheet(src: string) {
  return src.includes("surreal-club-studio");
}

export function MerchImage({
  src,
  alt,
  className,
  priority = false,
  sizes = "100vw",
  fit = "cover",
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  fit?: "cover" | "contain";
}) {
  const frame = `absolute inset-0 h-full w-full ${fit === "contain" ? "object-contain" : "object-cover"} ${className ?? ""}`;
  if (src.startsWith("http")) {
    return <img src={src} alt={alt} className={frame} />;
  }
  return <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className={frame} />;
}
