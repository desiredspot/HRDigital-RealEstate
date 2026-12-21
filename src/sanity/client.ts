import { createClient } from "next-sanity";
import { createImageUrlBuilder } from "@sanity/image-url";
import { apiVersion, dataset, projectId, sanityEnabled } from "./env";

export const client = sanityEnabled ? createClient({ projectId, dataset, apiVersion, useCdn: true }) : null;

/** Server-only client with write access, used to save inquiries. */
export const writeClient =
  sanityEnabled && process.env.SANITY_API_WRITE_TOKEN
    ? createClient({ projectId, dataset, apiVersion, useCdn: false, token: process.env.SANITY_API_WRITE_TOKEN })
    : null;

const builder = sanityEnabled ? createImageUrlBuilder({ projectId, dataset }) : null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function imageUrl(source: any, width = 1600) {
  if (!builder || !source?.asset) return null;
  return builder.image(source).width(width).auto("format").quality(80).url();
}
