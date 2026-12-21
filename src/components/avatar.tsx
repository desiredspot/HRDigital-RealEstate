import Image from "next/image";

export function Avatar({ name, photo, size = 56 }: { name: string; photo?: string | null; size?: number }) {
  const initials = name.split(/\s+/).slice(0, 2).map((p) => p[0]).join("");
  if (photo) return <Image src={photo} alt={name} width={size} height={size} className="rounded-full object-cover" />;
  return (
    <span
      style={{ width: size, height: size }}
      className="grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#f3e3cf] to-[#cfdcec] text-lg font-semibold"
    >
      {initials}
    </span>
  );
}
