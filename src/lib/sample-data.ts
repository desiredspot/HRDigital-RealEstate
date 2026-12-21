import type { PortableTextBlock } from "@portabletext/react";
import type { Agent, Property, PropertyType, Status } from "./types";

/**
 * Built-in listings used until a Sanity project is connected, and the source for the
 * Sanity seed file (npm run seed:generate). Photos are from Unsplash.
 */
const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;
const P = {
  modern1: "1600596542815-ffad4c1539a9",
  modern2: "1600585154340-be6161a56a0c",
  modern3: "1613490493576-7fde63acd811",
  modern4: "1600047509807-ba8f99d2cdde",
  house1: "1568605114967-8130f3a36994",
  house2: "1570129477492-45c003edd2be",
  house3: "1580587771525-78b9dba3b914",
  house4: "1512917774080-9991f1c4c750",
  house5: "1564013799919-ab600027ffc6",
  house6: "1605276374104-dee2a0ed3cd6",
  living1: "1600607687939-ce8a6c25118c",
  living2: "1502672260266-1c1ef2d93688",
  living3: "1522708323590-d24dbb6b0267",
  living4: "1560448204-e02f11c3d0e2",
  living5: "1493809842364-78817add7ffb",
  kitchen: "1484154218962-a197022b5858",
  office1: "1497366216548-37526070297c",
  office2: "1486406146926-c627a92ad1ab",
};

const block = (text: string, key: string): PortableTextBlock => ({
  _type: "block",
  _key: key,
  style: "normal",
  markDefs: [],
  children: [{ _type: "span", _key: `${key}s`, text, marks: [] }],
});

export const SAMPLE_AGENTS: Agent[] = [
  { id: "agent-amelia", name: "Amelia Stephenson", title: "Senior Agent", phone: "+1 (408) 555-0142", email: "amelia@hrdigital-estates.dev", bio: "Twelve years helping families buy and sell across the South Bay." },
  { id: "agent-daniel", name: "Daniel Brooks", title: "Commercial Specialist", phone: "+1 (650) 555-0187", email: "daniel@hrdigital-estates.dev", bio: "Office, retail and mixed-use leasing on the Peninsula." },
  { id: "agent-priya", name: "Priya Raman", title: "Rentals Lead", phone: "+1 (415) 555-0119", email: "priya@hrdigital-estates.dev", bio: "Finds the right rental fast, from studios to family homes." },
];

type Row = [
  slug: string, title: string, status: Status, type: PropertyType, price: number,
  street: string, city: string, zip: string, lat: number, lng: number,
  beds: number, baths: number, sqft: number, year: number, agent: number, images: string[], features: string[], blurb: string,
];

const ROWS: Row[] = [
  ["201-prague-dr-san-jose", "Modern two-storey home with garden", "sale", "house", 1650000, "201 Prague Dr", "San Jose", "95119", 37.2327, -121.7864, 4, 3, 1868, 2021, 0,
    [P.modern1, P.living1, P.kitchen, P.living2], ["Open-plan living", "Floor-to-ceiling glass", "Landscaped garden", "2-car garage", "Smart home", "Solar panels"],
    "A light-filled contemporary home on a quiet street in Santa Teresa. Floor-to-ceiling glass opens the living space onto a landscaped garden, and the upstairs suites look out over the trees."],
  ["88-almaden-ave-unit-1204", "Skyline condo with wraparound balcony", "sale", "condo", 899000, "88 Almaden Ave #1204", "San Jose", "95113", 37.3318, -121.8890, 2, 2, 1120, 2017, 0,
    [P.living2, P.living3, P.kitchen], ["Concierge", "Rooftop pool", "Gym", "EV charging", "Balcony"],
    "Twelfth-floor corner condo in downtown San Jose with sweeping skyline views, a wraparound balcony and full-service building amenities."],
  ["1450-oak-grove-ct-palo-alto", "Family home near top-rated schools", "sale", "house", 3450000, "1450 Oak Grove Ct", "Palo Alto", "94303", 37.4334, -122.1290, 5, 4, 2950, 2012, 0,
    [P.house1, P.living1, P.kitchen, P.living4], ["Chef's kitchen", "Home office", "Pool", "Walk to schools", "Guest suite"],
    "Spacious five-bedroom home on a cul-de-sac in Palo Alto, minutes from top-rated schools, parks and University Avenue."],
  ["725-castro-st-mountain-view", "Updated townhouse off Castro Street", "sale", "townhouse", 1295000, "725 Castro St", "Mountain View", "94041", 37.3894, -122.0819, 3, 2.5, 1540, 2009, 0,
    [P.house2, P.living5, P.kitchen], ["Attached garage", "Private patio", "Walk to Caltrain", "In-unit laundry"],
    "Three-level townhouse a short walk from Castro Street's restaurants and Caltrain, with a private patio and attached two-car garage."],
  ["310-lakeview-dr-santa-clara", "Single-storey ranch with big backyard", "sale", "house", 1880000, "310 Lakeview Dr", "Santa Clara", "95051", 37.3541, -121.9692, 4, 2, 1760, 1964, 0,
    [P.house3, P.living4, P.kitchen], ["Large lot", "Fruit trees", "Updated kitchen", "Hardwood floors"],
    "Classic single-storey ranch on an oversized lot with mature fruit trees, an updated kitchen and room to expand."],
  ["9-skyline-blvd-los-gatos", "Hillside villa with valley views", "sale", "house", 4950000, "9 Skyline Blvd", "Los Gatos", "95030", 37.2358, -121.9624, 5, 5, 4200, 2019, 0,
    [P.modern3, P.living1, P.kitchen, P.living2], ["Infinity pool", "Wine cellar", "Home theatre", "Valley views", "Gated entry"],
    "Architect-designed hillside villa with an infinity pool, panoramic valley views and indoor-outdoor living on every level."],
  ["55-mission-bay-blvd-unit-508", "Bright condo in Mission Bay", "sale", "condo", 1150000, "55 Mission Bay Blvd #508", "San Francisco", "94158", 37.7706, -122.3912, 2, 2, 1050, 2015, 0,
    [P.living3, P.living5, P.kitchen], ["Bay views", "Doorman", "Parking included", "Pet friendly"],
    "Sunny two-bedroom condo in Mission Bay with bay views, a doorman building and deeded parking."],
  ["16-n-1st-st-apt-4b", "Furnished 1-bed apartment downtown", "rent", "apartment", 3200, "16 N 1st St, Apt 4B", "San Jose", "95113", 37.3370, -121.8914, 1, 1, 720, 2018, 2,
    [P.living4, P.living3, P.kitchen], ["Furnished", "In-unit laundry", "Gym", "Bike storage"],
    "Fully furnished one-bedroom in the heart of downtown, steps from light rail, cafes and SAP Center."],
  ["2200-el-camino-real-unit-3", "Three-bedroom townhome for rent", "rent", "townhouse", 5600, "2200 El Camino Real #3", "Palo Alto", "94306", 37.4260, -122.1430, 3, 2.5, 1600, 2014, 2,
    [P.house4, P.living5, P.kitchen], ["Garage", "Patio", "Near Stanford", "Dishwasher"],
    "Three-bedroom townhome with a private patio and garage, close to Stanford and California Avenue."],
  ["480-arguello-blvd", "Edwardian flat with period details", "rent", "apartment", 4800, "480 Arguello Blvd", "San Francisco", "94118", 37.7800, -122.4590, 2, 1, 1180, 1912, 2,
    [P.living2, P.living1, P.kitchen], ["Bay windows", "Hardwood floors", "Near Golden Gate Park", "Shared garden"],
    "Light Edwardian flat in Inner Richmond with bay windows, original moulding and a shared garden, two blocks from the park."],
  ["100-innovation-way-suite-200", "Creative office suite with skyline views", "rent", "commercial", 18500, "100 Innovation Way, Suite 200", "Mountain View", "94043", 37.4085, -122.0773, 0, 2, 6200, 2016, 1,
    [P.office1, P.office2], ["Open floor plan", "4 meeting rooms", "Kitchen", "Bike parking", "24/7 access"],
    "Move-in-ready 6,200 sq ft office with an open floor plan, four meeting rooms and a full kitchen, close to Shoreline and US-101."],
  ["3300-stevens-creek-blvd", "Corner retail building on Stevens Creek", "sale", "commercial", 6750000, "3300 Stevens Creek Blvd", "San Jose", "95117", 37.3233, -121.9530, 0, 4, 11800, 2001, 1,
    [P.office2, P.office1], ["High traffic", "Corner lot", "On-site parking", "Fully leased"],
    "Fully leased corner retail building on high-traffic Stevens Creek Boulevard with on-site parking and long-term tenants."],
  ["42-willow-glen-way", "Craftsman bungalow in Willow Glen", "sale", "house", 1725000, "42 Willow Glen Way", "San Jose", "95125", 37.3005, -121.8960, 3, 2, 1650, 1938, 0,
    [P.house5, P.living4, P.kitchen], ["Original details", "Detached studio", "Walk to Lincoln Ave", "Front porch"],
    "Charming Craftsman bungalow on a tree-lined street, with a detached studio and an easy walk to Lincoln Avenue."],
  ["1880-meridian-ave", "Four-bedroom home for rent", "rent", "house", 6200, "1880 Meridian Ave", "San Jose", "95125", 37.2990, -121.9140, 4, 3, 2100, 2005, 2,
    [P.house6, P.living1, P.kitchen], ["Backyard", "2-car garage", "Air conditioning", "Pets considered"],
    "Spacious four-bedroom family home with a private backyard and two-car garage, near Meridian shops and schools."],
];

export const SAMPLE_PROPERTIES: Property[] = ROWS.map((r, i) => {
  const [slug, title, status, type, price, street, city, zip, lat, lng, beds, baths, sqft, year, agent, imgs, features, blurb] = r;
  return {
    id: `sample-${i + 1}`,
    slug,
    title,
    status,
    type,
    price,
    address: { street, city, state: "CA", zip },
    lat,
    lng,
    beds,
    baths,
    sqft,
    yearBuilt: year,
    lotSize: type === "house" ? Math.round(sqft * 2.6) : undefined,
    images: imgs.map((id, j) => ({ url: u(id), alt: j === 0 ? `${title}, exterior` : `${title}, interior ${j}` })),
    description: [
      block(blurb, `d${i}a`),
      block(
        status === "rent"
          ? "Available now on a 12-month lease. Contact the agent to arrange a viewing or ask about move-in dates."
          : "Contact the agent to request a private tour, ask about disclosures, or discuss financing options.",
        `d${i}b`,
      ),
    ],
    features,
    agent: SAMPLE_AGENTS[agent]!,
    featured: i === 0,
    publishedAt: new Date(Date.UTC(2026, 11, 16) - i * 2 * 86_400_000).toISOString(),
  };
});
