import { defineField, defineType } from "sanity";
import { EnvelopeIcon } from "@sanity/icons/Envelope";

/** Created by the website's forms. Staff update `status` as they follow up. */
export const inquiry = defineType({
  name: "inquiry",
  title: "Inquiry",
  type: "document",
  icon: EnvelopeIcon,
  fields: [
    defineField({
      name: "status",
      type: "string",
      options: { list: ["new", "contacted", "closed"], layout: "radio", direction: "horizontal" },
      initialValue: "new",
    }),
    defineField({
      name: "kind",
      type: "string",
      readOnly: true,
      options: { list: [{ title: "Property question", value: "info" }, { title: "Tour request", value: "tour" }, { title: "General contact", value: "contact" }] },
    }),
    defineField({ name: "name", type: "string", readOnly: true }),
    defineField({ name: "email", type: "string", readOnly: true }),
    defineField({ name: "phone", type: "string", readOnly: true }),
    defineField({ name: "message", type: "text", readOnly: true }),
    defineField({ name: "tourDate", title: "Preferred tour date", type: "date", readOnly: true }),
    defineField({ name: "tourTime", title: "Preferred tour time", type: "string", readOnly: true }),
    defineField({ name: "property", type: "reference", to: [{ type: "property" }], readOnly: true }),
    defineField({ name: "propertyTitle", type: "string", readOnly: true, hidden: true }),
    defineField({ name: "submittedAt", type: "datetime", readOnly: true }),
    defineField({ name: "notes", title: "Internal notes", type: "text", rows: 3 }),
  ],
  preview: {
    select: { name: "name", kind: "kind", status: "status", property: "property.title", propertyTitle: "propertyTitle" },
    prepare: ({ name, kind, status, property, propertyTitle }) => ({
      title: `${name} · ${kind === "tour" ? "Tour request" : kind === "contact" ? "Contact" : "Question"}`,
      subtitle: `${(status ?? "new").toUpperCase()}${property || propertyTitle ? ` · ${property ?? propertyTitle}` : ""}`,
    }),
  },
  orderings: [{ title: "Newest", name: "newest", by: [{ field: "submittedAt", direction: "desc" }] }],
});
