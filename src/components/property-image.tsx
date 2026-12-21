import Image from "next/image";

/** Photo with a soft placeholder background while it loads (or if it can't). */
export function PropertyImage({
  src,
  alt,
  sizes,
  priority,
  className = "",
}: {
  src?: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-[#e9e2d8] to-[#d7e3ef] ${className}`}>
      {src && <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />}
    </div>
  );
}
