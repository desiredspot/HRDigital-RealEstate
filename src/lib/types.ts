import type { PortableTextBlock } from "@portabletext/react";

export type PropertyType = "house" | "condo" | "apartment" | "townhouse" | "commercial" | "land";
export type Status = "sale" | "rent";

export type Agent = {
  id: string;
  name: string;
  title: string;
  phone?: string;
  email?: string;
  photo?: string | null;
  bio?: string;
};

export type Property = {
  id: string;
  slug: string;
  title: string;
  status: Status;
  type: PropertyType;
  price: number; // USD; monthly for rentals
  address: { street: string; city: string; state: string; zip?: string };
  lat?: number;
  lng?: number;
  beds: number;
  baths: number;
  sqft: number;
  lotSize?: number;
  yearBuilt?: number;
  images: { url: string; alt: string }[];
  description: PortableTextBlock[];
  features: string[];
  agent: Agent | null;
  featured: boolean;
  publishedAt: string;
};

export type Filters = {
  q?: string;
  type?: PropertyType;
  status?: Status;
  minPrice?: number;
  maxPrice?: number;
  beds?: number;
  baths?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "sqft";
};

export const TYPE_LABEL: Record<PropertyType, string> = {
  house: "House",
  condo: "Condo",
  apartment: "Apartment",
  townhouse: "Townhouse",
  commercial: "Commercial",
  land: "Land",
};
