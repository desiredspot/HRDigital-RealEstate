"use client";

import { useState } from "react";
import { PropertyImage } from "./property-image";

export function Gallery({ images, title }: { images: { url: string; alt: string }[]; title: string }) {
  const [i, setI] = useState(0);
  if (!images.length) return <PropertyImage alt={title} sizes="100vw" className="aspect-[16/9] rounded-[28px]" />;
  return (
    <div>
      <PropertyImage src={images[i]!.url} alt={images[i]!.alt} sizes="(min-width: 1024px) 65vw, 100vw" priority className="aspect-[16/10] rounded-[28px]" />
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {images.slice(0, 8).map((img, j) => (
            <button
              key={img.url}
              type="button"
              onClick={() => setI(j)}
              aria-label={`Show photo ${j + 1}`}
              className={`overflow-hidden rounded-2xl ring-offset-2 ${j === i ? "ring-2 ring-ink" : "opacity-80 hover:opacity-100"}`}
            >
              <PropertyImage src={img.url} alt={img.alt} sizes="20vw" className="aspect-[4/3]" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
