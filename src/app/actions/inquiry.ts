"use server";

import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { client, writeClient } from "@/sanity/client";
import { sendInquiryEmails } from "@/lib/notify";

export type InquiryState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string[]>; values?: Record<string, string> };

const schema = z
  .object({
    kind: z.enum(["info", "tour", "contact"]),
    name: z.string({ error: "Please enter your name" }).trim().min(2, "Please enter your name"),
    email: z.email("Enter a valid email"),
    phone: z.string().trim().max(30).optional(),
    message: z.string().trim().max(2000).optional(),
    tourDate: z.string().optional(),
    tourTime: z.string().optional(),
    propertyId: z.string().optional(),
    propertyTitle: z.string().optional(),
    propertySlug: z.string().optional(),
  })
  .refine((d) => d.kind !== "tour" || (d.tourDate && d.tourTime), { path: ["tourDate"], message: "Pick a date and time" })
  .refine((d) => d.kind === "tour" || (d.message && d.message.length >= 5), { path: ["message"], message: "Tell us a little about what you need" });

export async function submitInquiry(_: InquiryState, fd: FormData): Promise<InquiryState> {
  const values: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string") values[k] = v;

  // Honeypot: real people never fill this hidden field.
  if (values.website) return { ok: true };

  const clean = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim() === "" ? undefined : v]));
  const r = schema.safeParse(clean);
  if (!r.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const i of r.error.issues) (fieldErrors[String(i.path[0])] ??= []).push(i.message);
    return { fieldErrors, values };
  }
  const d = r.data;
  const doc = {
    _type: "inquiry" as const,
    status: "new",
    kind: d.kind,
    name: d.name,
    email: d.email,
    phone: d.phone,
    message: d.message,
    tourDate: d.tourDate,
    tourTime: d.tourTime,
    propertyTitle: d.propertyTitle,
    submittedAt: new Date().toISOString(),
    // Only real Sanity documents can be referenced (sample listings have ids like "sample-3").
    ...(d.propertyId && !d.propertyId.startsWith("sample-") && { property: { _type: "reference" as const, _ref: d.propertyId } }),
  };

  let savedId: string | undefined;
  try {
    if (writeClient) {
      savedId = (await writeClient.create(doc))._id;
    } else {
      // No Sanity write token yet: keep inquiries in a local file so nothing is lost during development.
      const dir = path.join(process.cwd(), ".data");
      await mkdir(dir, { recursive: true });
      await appendFile(path.join(dir, "inquiries.jsonl"), JSON.stringify(doc) + "\n");
      console.info("[inquiry] saved locally:", doc.kind, doc.name, doc.propertyTitle ?? "");
    }
  } catch (e) {
    console.error("[inquiry] failed to save", e);
    return { error: "Sorry, we couldn't send your message. Please try again or call us.", values };
  }

  // Email alerts: never block or fail the submission because of email problems.
  try {
    const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
    const agentEmail =
      client && doc.property
        ? await client.fetch<string | null>(`*[_id == $id][0].agent->email`, { id: doc.property._ref })
        : null;
    await sendInquiryEmails(
      {
        ...d,
        propertyUrl: site && d.propertySlug ? `${site}/properties/${d.propertySlug}` : undefined,
        studioUrl: site ? `${site}/studio/leads${savedId ? `?open=${savedId}` : ""}` : undefined,
      },
      agentEmail,
    );
  } catch (e) {
    console.error("[inquiry] notification step failed", e);
  }
  return { ok: true };
}
