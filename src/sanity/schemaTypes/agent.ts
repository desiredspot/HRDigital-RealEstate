import { defineField, defineType } from "sanity";
import { UserIcon } from "@sanity/icons/User";

export const agent = defineType({
  name: "agent",
  title: "Agent",
  type: "document",
  icon: UserIcon,
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "title", type: "string", initialValue: "Agent" }),
    defineField({ name: "photo", type: "image", options: { hotspot: true } }),
    defineField({ name: "phone", type: "string" }),
    defineField({ name: "email", type: "string", validation: (r) => r.email() }),
    defineField({ name: "bio", type: "text", rows: 3 }),
  ],
  preview: { select: { title: "name", subtitle: "title", media: "photo" } },
});
