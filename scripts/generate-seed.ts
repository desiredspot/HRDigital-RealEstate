/**
 * Writes seed/data.ndjson from the built-in sample listings, ready for:
 *   npx sanity dataset import seed/data.ndjson production --replace
 * Sanity downloads each photo from its URL during import.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { SAMPLE_AGENTS, SAMPLE_PROPERTIES } from "../src/lib/sample-data";

const docs: object[] = [];

for (const a of SAMPLE_AGENTS) {
  docs.push({ _id: a.id, _type: "agent", name: a.name, title: a.title, phone: a.phone, email: a.email, bio: a.bio });
}

for (const p of SAMPLE_PROPERTIES) {
  const [main, ...rest] = p.images;
  docs.push({
    _id: `property-${p.slug}`,
    _type: "property",
    title: p.title,
    slug: { _type: "slug", current: p.slug },
    status: p.status,
    propertyType: p.type,
    price: p.price,
    featured: p.featured,
    agent: p.agent ? { _type: "reference", _ref: p.agent.id } : undefined,
    beds: p.beds,
    baths: p.baths,
    sqft: p.sqft,
    lotSize: p.lotSize,
    yearBuilt: p.yearBuilt,
    features: p.features,
    description: p.description,
    mainImage: main && { _type: "image", _sanityAsset: `image@${main.url}`, alt: main.alt },
    gallery: rest.map((img, i) => ({ _type: "image", _key: `g${i}`, _sanityAsset: `image@${img.url}`, alt: img.alt })),
    address: p.address,
    location: p.lat !== undefined ? { _type: "geopoint", lat: p.lat, lng: p.lng } : undefined,
    publishedAt: p.publishedAt,
  });
}

// Example inquiries so the Studio inbox isn't empty (as if submitted from the website forms).
const day = 86_400_000;
const now = Date.now();
const iso = (msAgo: number) => new Date(now - msAgo).toISOString();
const dateIn = (days: number) => new Date(now + days * day).toISOString().slice(0, 10);
const ref = (slug: string) => ({ _type: "reference", _ref: `property-${slug}` });
const title = (slug: string) => {
  const p = SAMPLE_PROPERTIES.find((x) => x.slug === slug)!;
  return `${p.title} (${p.address.street})`;
};
const inquiries = [
  { id: "1", status: "new", kind: "tour", name: "Rahul Kumar", email: "rahul.kumar@example.com", phone: "+91 98765 43210",
    message: "We'd like to see the garden and the upstairs suites. Two adults and one child.", tourDate: dateIn(1), tourTime: "11:00",
    slug: "201-prague-dr-san-jose", at: 2 * 3600_000 },
  { id: "2", status: "new", kind: "info", name: "Sarah Mitchell", email: "sarah.m@example.com", phone: "+1 (408) 555-0199",
    message: "Hi, is the HOA fee included in the listing price? Also, is one parking space deeded?", slug: "88-almaden-ave-unit-1204", at: 5 * 3600_000 },
  { id: "3", status: "contacted", kind: "tour", name: "Arjun Mehta", email: "arjun.mehta@example.com", phone: "+1 (650) 555-0123",
    message: "Can we see it on a weekend? Weekdays are hard for us.", tourDate: dateIn(3), tourTime: "14:00",
    slug: "1450-oak-grove-ct-palo-alto", at: 1 * day, notes: "Called on Friday. Saturday 2 PM confirmed with Amelia." },
  { id: "4", status: "new", kind: "info", name: "Lena Park", email: "lena.park@example.com",
    message: "Is the furnished apartment available from the 1st of next month? Are pets allowed?", slug: "16-n-1st-st-apt-4b", at: 1.5 * day },
  { id: "5", status: "contacted", kind: "info", name: "Vikram Rao", email: "vikram@startup.example.com", phone: "+1 (415) 555-0175",
    message: "We're a 30-person team. Can the office suite be split, and is a 3-year lease negotiable?",
    slug: "100-innovation-way-suite-200", at: 3 * day, notes: "Sent floor plan. Daniel following up on lease terms." },
  { id: "6", status: "new", kind: "contact", name: "Anita Sharma", email: "anita.sharma@example.com", phone: "+1 (408) 555-0144",
    message: "I'm planning to sell my 3-bed home in Willow Glen next spring. Could an agent give me a valuation?", at: 4 * day },
  { id: "7", status: "closed", kind: "tour", name: "Michael Chen", email: "m.chen@example.com", phone: "+1 (669) 555-0110",
    message: "Interested in a second viewing with my parents.", tourDate: dateIn(-5), tourTime: "12:00",
    slug: "42-willow-glen-way", at: 9 * day, notes: "Toured twice. Made an offer, handed over to the transaction team." },
  { id: "8", status: "closed", kind: "info", name: "Priya Nair", email: "priya.nair@example.com",
    message: "Is the townhome still available? We need 3 bedrooms near Stanford.", slug: "2200-el-camino-real-unit-3", at: 12 * day,
    notes: "Lease signed for Jan 1." },
];
for (const q of inquiries) {
  docs.push({
    _id: `inquiry-sample-${q.id}`,
    _type: "inquiry",
    status: q.status,
    kind: q.kind,
    name: q.name,
    email: q.email,
    phone: q.phone,
    message: q.message,
    tourDate: q.tourDate,
    tourTime: q.tourTime,
    property: q.slug ? ref(q.slug) : undefined,
    propertyTitle: q.slug ? title(q.slug) : undefined,
    submittedAt: iso(q.at),
    notes: q.notes,
  });
}

mkdirSync("seed", { recursive: true });
writeFileSync("seed/data.ndjson", docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
console.log(`Wrote ${docs.length} documents to seed/data.ndjson`);
