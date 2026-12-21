import type { Filters, Property } from "./types";
import { SAMPLE_PROPERTIES } from "./sample-data";
import { client, imageUrl } from "@/sanity/client";

const PROJECTION = `{
  "id": _id,
  "slug": slug.current,
  title,
  status,
  "type": propertyType,
  price,
  address,
  "lat": location.lat,
  "lng": location.lng,
  "beds": coalesce(beds, 0),
  "baths": coalesce(baths, 0),
  "sqft": coalesce(sqft, 0),
  lotSize,
  yearBuilt,
  mainImage,
  gallery,
  "description": coalesce(description, []),
  "features": coalesce(features, []),
  "featured": coalesce(featured, false),
  "publishedAt": coalesce(publishedAt, _createdAt),
  "agent": agent->{ "id": _id, name, "title": coalesce(title, "Agent"), phone, email, photo, bio }
}`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalize(raw: any): Property {
  const imgs = [raw.mainImage, ...(raw.gallery ?? [])]
    .map((img) => ({ url: imageUrl(img), alt: img?.alt || raw.title }))
    .filter((i): i is { url: string; alt: string } => !!i.url);
  return {
    ...raw,
    address: raw.address ?? { street: "", city: "", state: "" },
    images: imgs,
    agent: raw.agent ? { ...raw.agent, photo: imageUrl(raw.agent.photo, 200) } : null,
  };
}

const ORDER: Record<NonNullable<Filters["sort"]>, string> = {
  newest: "publishedAt desc",
  price_asc: "price asc",
  price_desc: "price desc",
  sqft: "sqft desc",
};

async function sanityFetch<T>(query: string, params: Record<string, unknown> = {}) {
  return client!.fetch<T>(query, params, { next: { revalidate: 60, tags: ["property"] } });
}

function matchSample(p: Property, f: Filters) {
  const q = f.q?.trim().toLowerCase();
  if (q) {
    const hay = [p.title, p.address.street, p.address.city, p.address.state, p.address.zip, p.type].join(" ").toLowerCase();
    // "San Jose, CA" should match: every word must appear somewhere.
    if (!q.split(/[\s,]+/).filter(Boolean).every((w) => hay.includes(w))) return false;
  }
  if (f.type && p.type !== f.type) return false;
  if (f.status && p.status !== f.status) return false;
  if (f.minPrice !== undefined && p.price < f.minPrice) return false;
  if (f.maxPrice !== undefined && p.price > f.maxPrice) return false;
  if (f.beds && p.beds < f.beds) return false;
  if (f.baths && p.baths < f.baths) return false;
  return true;
}

function sortSample(list: Property[], sort: Filters["sort"] = "newest") {
  const s = [...list];
  if (sort === "price_asc") s.sort((a, b) => a.price - b.price);
  else if (sort === "price_desc") s.sort((a, b) => b.price - a.price);
  else if (sort === "sqft") s.sort((a, b) => b.sqft - a.sqft);
  else s.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return s;
}

export async function getProperties(f: Filters = {}, limit?: number): Promise<Property[]> {
  if (!client) {
    const list = sortSample(SAMPLE_PROPERTIES.filter((p) => matchSample(p, f)), f.sort);
    return limit ? list.slice(0, limit) : list;
  }
  const conds = ['_type == "property"', "defined(slug.current)"];
  const params: Record<string, unknown> = {};
  if (f.q?.trim()) {
    params.terms = f.q.split(/[\s,]+/).filter(Boolean).map((w) => `${w}*`);
    conds.push("[title, address.street, address.city, address.state, address.zip, propertyType] match $terms");
  }
  if (f.type) (params.type = f.type), conds.push("propertyType == $type");
  if (f.status) (params.status = f.status), conds.push("status == $status");
  if (f.minPrice !== undefined) (params.minPrice = f.minPrice), conds.push("price >= $minPrice");
  if (f.maxPrice !== undefined) (params.maxPrice = f.maxPrice), conds.push("price <= $maxPrice");
  if (f.beds) (params.beds = f.beds), conds.push("beds >= $beds");
  if (f.baths) (params.baths = f.baths), conds.push("baths >= $baths");
  const slice = limit ? `[0...${limit}]` : "";
  const raw = await sanityFetch<unknown[]>(`*[${conds.join(" && ")}] | order(${ORDER[f.sort ?? "newest"]})${slice} ${PROJECTION}`, params);
  return raw.map(normalize);
}

export async function getProperty(slug: string): Promise<Property | null> {
  if (!client) return SAMPLE_PROPERTIES.find((p) => p.slug === slug) ?? null;
  const raw = await sanityFetch<unknown | null>(`*[_type == "property" && slug.current == $slug][0] ${PROJECTION}`, { slug });
  return raw ? normalize(raw) : null;
}

export async function getFeatured(): Promise<Property | null> {
  if (!client) return SAMPLE_PROPERTIES.find((p) => p.featured) ?? SAMPLE_PROPERTIES[0] ?? null;
  const raw = await sanityFetch<unknown | null>(
    `*[_type == "property" && defined(slug.current)] | order(featured desc, publishedAt desc)[0] ${PROJECTION}`,
  );
  return raw ? normalize(raw) : null;
}

export async function getSimilar(p: Property, limit = 3) {
  const same = await getProperties({ status: p.status, type: p.type });
  const others = same.filter((x) => x.id !== p.id);
  if (others.length >= limit) return others.slice(0, limit);
  const more = (await getProperties({ status: p.status })).filter((x) => x.id !== p.id && !others.includes(x));
  return [...others, ...more].slice(0, limit);
}

export async function getCities(): Promise<string[]> {
  if (!client) return [...new Set(SAMPLE_PROPERTIES.map((p) => `${p.address.city}, ${p.address.state}`))].sort();
  const rows = await sanityFetch<{ city: string; state: string }[]>(`*[_type == "property"]{ "city": address.city, "state": address.state }`);
  return [...new Set(rows.filter((r) => r.city).map((r) => `${r.city}, ${r.state}`))].sort();
}
