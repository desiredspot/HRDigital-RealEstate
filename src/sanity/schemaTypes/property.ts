import { defineArrayMember, defineField, defineType } from "sanity";
import { HomeIcon } from "@sanity/icons/Home";

export const PROPERTY_TYPES = [
  { title: "House", value: "house" },
  { title: "Condo", value: "condo" },
  { title: "Apartment", value: "apartment" },
  { title: "Townhouse", value: "townhouse" },
  { title: "Commercial", value: "commercial" },
  { title: "Land", value: "land" },
];

export const property = defineType({
  name: "property",
  title: "Property",
  type: "document",
  icon: HomeIcon,
  groups: [
    { name: "main", title: "Main", default: true },
    { name: "details", title: "Details" },
    { name: "media", title: "Photos" },
    { name: "location", title: "Location" },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "main", validation: (r) => r.required().max(90) }),
    defineField({
      name: "slug",
      type: "slug",
      group: "main",
      options: { source: "title", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "status",
      type: "string",
      group: "main",
      options: { list: [{ title: "For sale", value: "sale" }, { title: "For rent", value: "rent" }], layout: "radio" },
      initialValue: "sale",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "propertyType",
      title: "Property type",
      type: "string",
      group: "main",
      options: { list: PROPERTY_TYPES },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "price",
      title: "Price (USD)",
      description: "Sale price, or monthly rent for rentals.",
      type: "number",
      group: "main",
      validation: (r) => r.required().min(0),
    }),
    defineField({ name: "featured", type: "boolean", group: "main", initialValue: false, description: "Show in the home page hero." }),
    defineField({ name: "agent", type: "reference", to: [{ type: "agent" }], group: "main" }),
    defineField({ name: "beds", type: "number", group: "details", validation: (r) => r.min(0) }),
    defineField({ name: "baths", type: "number", group: "details", validation: (r) => r.min(0) }),
    defineField({ name: "sqft", title: "Area (sq ft)", type: "number", group: "details", validation: (r) => r.min(0) }),
    defineField({ name: "lotSize", title: "Lot size (sq ft)", type: "number", group: "details" }),
    defineField({ name: "yearBuilt", type: "number", group: "details" }),
    defineField({
      name: "features",
      type: "array",
      group: "details",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
    }),
    defineField({ name: "description", type: "array", group: "details", of: [defineArrayMember({ type: "block" })] }),
    defineField({
      name: "mainImage",
      type: "image",
      group: "media",
      options: { hotspot: true },
      fields: [defineField({ name: "alt", type: "string", title: "Alt text" })],
      validation: (r) => r.required(),
    }),
    defineField({
      name: "gallery",
      type: "array",
      group: "media",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [defineField({ name: "alt", type: "string", title: "Alt text" })],
        }),
      ],
    }),
    defineField({
      name: "address",
      type: "object",
      group: "location",
      fields: [
        defineField({ name: "street", type: "string", validation: (r) => r.required() }),
        defineField({ name: "city", type: "string", validation: (r) => r.required() }),
        defineField({ name: "state", type: "string", validation: (r) => r.required() }),
        defineField({ name: "zip", type: "string" }),
      ],
    }),
    defineField({ name: "location", title: "Map position", type: "geopoint", group: "location" }),
    defineField({ name: "publishedAt", type: "datetime", group: "main", initialValue: () => new Date().toISOString() }),
  ],
  preview: {
    select: { title: "title", city: "address.city", price: "price", status: "status", media: "mainImage" },
    prepare: ({ title, city, price, status, media }) => ({
      title,
      subtitle: `${city ?? ""} · $${(price ?? 0).toLocaleString("en-US")}${status === "rent" ? "/mo" : ""}`,
      media,
    }),
  },
  orderings: [
    { title: "Newest", name: "newest", by: [{ field: "publishedAt", direction: "desc" }] },
    { title: "Price, high to low", name: "priceDesc", by: [{ field: "price", direction: "desc" }] },
  ],
});
