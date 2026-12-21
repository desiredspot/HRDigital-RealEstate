import Link from "next/link";
import { Bath, BedDouble, Maximize } from "lucide-react";
import type { Property } from "@/lib/types";
import { TYPE_LABEL } from "@/lib/types";
import { formatPrice, type Currency } from "@/lib/currency";
import { PropertyImage } from "./property-image";

export function PropertyCard({ p, currency, wide = false }: { p: Property; currency: Currency; wide?: boolean }) {
  return (
    <Link href={`/properties/${p.slug}`} className="group block">
      <div className="relative">
        <PropertyImage
          src={p.images[0]?.url}
          alt={p.images[0]?.alt ?? p.title}
          sizes={wide ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"}
          className={`rounded-[22px] transition duration-300 group-hover:brightness-95 ${wide ? "aspect-[16/10]" : "aspect-[4/3.6]"}`}
        />
        <div className="absolute top-3 left-3 flex gap-1.5">
          <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium backdrop-blur">{p.status === "rent" ? "For rent" : "For sale"}</span>
          <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium backdrop-blur">{TYPE_LABEL[p.type]}</span>
        </div>
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xl font-semibold">
            {formatPrice(p.price, currency)}
            {p.status === "rent" && <span className="text-base font-normal text-muted">/mo</span>}
          </p>
          <p className="mt-0.5 truncate text-[15px]">{p.address.street}</p>
          <p className="truncate text-sm text-muted">{p.address.city}, {p.address.state} {p.address.zip}</p>
        </div>
      </div>
      <div className="mt-3 flex gap-4 text-sm text-muted">
        {p.beds > 0 && <span className="flex items-center gap-1.5"><BedDouble className="size-4" /> {p.beds} beds</span>}
        <span className="flex items-center gap-1.5"><Bath className="size-4" /> {p.baths} baths</span>
        <span className="flex items-center gap-1.5"><Maximize className="size-4" /> {p.sqft.toLocaleString("en-US")} sqft</span>
      </div>
    </Link>
  );
}
