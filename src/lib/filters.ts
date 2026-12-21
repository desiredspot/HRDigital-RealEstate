import type { Filters, PropertyType, Status } from "./types";
import { TYPE_LABEL } from "./types";

export type SearchParams = Record<string, string | undefined>;

/** Turns URL search params into validated filters. */
export function parseFilters(sp: SearchParams): Filters {
  const num = (v?: string) => (v && !isNaN(Number(v)) && v !== "" ? Number(v) : undefined);
  let minPrice = num(sp.min);
  let maxPrice = num(sp.max);
  if (sp.price) {
    const [a, b] = sp.price.split("-");
    minPrice = num(a) ?? minPrice;
    maxPrice = num(b) ?? maxPrice;
  }
  const sorts = ["newest", "price_asc", "price_desc", "sqft"] as const;
  return {
    q: sp.q?.trim() || undefined,
    type: sp.type && sp.type in TYPE_LABEL ? (sp.type as PropertyType) : undefined,
    status: sp.status === "sale" || sp.status === "rent" ? (sp.status as Status) : undefined,
    minPrice,
    maxPrice,
    beds: num(sp.beds),
    baths: num(sp.baths),
    sort: sorts.includes(sp.sort as (typeof sorts)[number]) ? (sp.sort as Filters["sort"]) : "newest",
  };
}
