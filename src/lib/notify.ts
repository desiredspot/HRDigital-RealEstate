/**
 * Email alerts for new inquiries, sent through Resend (resend.com, free tier: 3,000 emails/month).
 * Configure RESEND_API_KEY, INQUIRY_NOTIFY_EMAIL and RESEND_FROM. Without a key, nothing is sent.
 */
type InquiryEmail = {
  kind: "info" | "tour" | "contact";
  name: string;
  email: string;
  phone?: string;
  message?: string;
  tourDate?: string;
  tourTime?: string;
  propertyTitle?: string;
  propertyUrl?: string;
  studioUrl?: string;
};

const KIND = { info: "Property question", tour: "Tour request", contact: "General enquiry" } as const;
const esc = (s = "") => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function fmtTour(date?: string, time?: string) {
  if (!date) return "";
  const d = new Date(`${date}T00:00:00`);
  const day = d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  if (!time) return day;
  const [h] = time.split(":").map(Number) as [number];
  return `${day} at ${h > 12 ? h - 12 : h}:00 ${h >= 12 ? "PM" : "AM"}`;
}

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f4f2ef;font-family:Helvetica,Arial,sans-serif;color:#121212">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:20px;overflow:hidden">
<tr><td style="padding:24px 32px;border-bottom:1px solid #eee;font-size:20px;font-weight:600">HRDigital<span style="color:#6b6b6b">-Estates</span></td></tr>
<tr><td style="padding:28px 32px"><h1 style="margin:0 0 16px;font-size:22px">${title}</h1>${body}</td></tr>
<tr><td style="padding:18px 32px;background:#fafafa;color:#888;font-size:12px">HRDigital-Estates · 150 Almaden Blvd, San Jose, CA · +1 (408) 555-0100</td></tr>
</table></td></tr></table></body></html>`;
}

const row = (k: string, v?: string) =>
  v ? `<tr><td style="padding:6px 0;color:#6b6b6b;width:130px;vertical-align:top">${k}</td><td style="padding:6px 0">${v}</td></tr>` : "";

async function send(payload: Record<string, unknown>) {
  const res = await fetch(process.env.RESEND_API_URL || "https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

export async function sendInquiryEmails(q: InquiryEmail, agentEmail?: string | null) {
  if (!process.env.RESEND_API_KEY) return { sent: false as const, reason: "RESEND_API_KEY not set" };
  const from = process.env.RESEND_FROM || "HRDigital-Estates <onboarding@resend.dev>";
  const team = (process.env.INQUIRY_NOTIFY_EMAIL || "").split(",").map((s) => s.trim()).filter(Boolean);
  const to = [...new Set([...team, ...(agentEmail ? [agentEmail] : [])])];
  const tour = fmtTour(q.tourDate, q.tourTime);
  const tasks: Promise<void>[] = [];

  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "";
  const first = q.name.split(" ")[0]!;
  const teamTemplate = process.env.RESEND_TEMPLATE_LEAD_ALERT;
  const customerTemplate = process.env.RESEND_TEMPLATE_CONFIRMATION;

  if (to.length && teamTemplate) {
    tasks.push(
      send({
        from,
        to,
        reply_to: q.email,
        subject: `New ${KIND[q.kind].toLowerCase()}: ${q.name}${q.propertyTitle ? ` · ${q.propertyTitle}` : ""}`,
        template: {
          id: teamTemplate,
          variables: {
            KIND: KIND[q.kind],
            NAME: q.name,
            FIRST_NAME: first,
            EMAIL: q.email,
            PHONE: q.phone || "Not given",
            PROPERTY: q.propertyTitle || "General enquiry",
            TOUR: tour || "Not requested",
            MESSAGE: q.message || "No message",
            REPLY_URL: `mailto:${q.email}`,
            WHATSAPP_URL: q.phone ? `https://wa.me/${q.phone.replace(/[^\d]/g, "")}` : `mailto:${q.email}`,
            DASHBOARD_URL: q.studioUrl || `${site}/studio`,
          },
        },
      }),
    );
  } else if (to.length) {
    const subject = `New ${KIND[q.kind].toLowerCase()}: ${q.name}${q.propertyTitle ? ` · ${q.propertyTitle}` : ""}`;
    const wa = q.phone ? `https://wa.me/${q.phone.replace(/[^\d]/g, "")}` : "";
    tasks.push(
      send({
        from,
        to,
        reply_to: q.email,
        subject,
        html: layout(
          `${KIND[q.kind]} from ${esc(q.name)}`,
          `<table width="100%" cellpadding="0" cellspacing="0" style="font-size:15px">
            ${row("Name", esc(q.name))}
            ${row("Email", `<a href="mailto:${esc(q.email)}">${esc(q.email)}</a>`)}
            ${row("Phone", q.phone ? `<a href="tel:${esc(q.phone)}">${esc(q.phone)}</a>${wa ? ` · <a href="${wa}">WhatsApp</a>` : ""}` : "")}
            ${row("Property", q.propertyTitle ? (q.propertyUrl ? `<a href="${q.propertyUrl}">${esc(q.propertyTitle)}</a>` : esc(q.propertyTitle)) : "")}
            ${row("Preferred tour", tour ? `<strong>${tour}</strong>` : "")}
          </table>
          ${q.message ? `<p style="margin:18px 0 0;padding:16px;background:#f6f4f1;border-radius:12px;white-space:pre-wrap">${esc(q.message)}</p>` : ""}
          <p style="margin:24px 0 0">
            <a href="mailto:${esc(q.email)}" style="display:inline-block;background:#121212;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600">Reply to ${esc(q.name.split(" ")[0]!)}</a>
            ${q.studioUrl ? `&nbsp; <a href="${q.studioUrl}" style="color:#121212">Open in dashboard →</a>` : ""}
          </p>`,
        ),
        text: `${KIND[q.kind]} from ${q.name}\nEmail: ${q.email}\nPhone: ${q.phone ?? "-"}\nProperty: ${q.propertyTitle ?? "-"}\nTour: ${tour || "-"}\n\n${q.message ?? ""}`,
      }),
    );
  }

  if (process.env.INQUIRY_AUTOREPLY !== "false" && customerTemplate) {
    tasks.push(
      send({
        from,
        to: [q.email],
        reply_to: team[0] ?? agentEmail ?? undefined,
        subject: q.kind === "tour" ? "We've received your tour request" : "Thanks for contacting HRDigital-Estates",
        template: {
          id: customerTemplate,
          variables: {
            FIRST_NAME: first,
            CONFIRMATION_TEXT:
              q.kind === "tour"
                ? `We've received your request to tour ${q.propertyTitle ?? "the property"}${tour ? ` on ${tour}` : ""}. An agent will confirm the time with you shortly.`
                : `We've received your message${q.propertyTitle ? ` about ${q.propertyTitle}` : ""}. An agent will get back to you within one business day.`,
            PROPERTY_URL: q.propertyUrl || `${site}/properties`,
            BUTTON_TEXT: q.propertyUrl ? "View the property" : "Browse properties",
          },
        },
      }),
    );
  } else if (process.env.INQUIRY_AUTOREPLY !== "false") {
    tasks.push(
      send({
        from,
        to: [q.email],
        reply_to: team[0] ?? agentEmail ?? undefined,
        subject: q.kind === "tour" ? "We've received your tour request" : "Thanks for contacting HRDigital-Estates",
        html: layout(
          `Thanks, ${esc(q.name.split(" ")[0]!)}!`,
          `<p style="font-size:15px;line-height:1.6;margin:0">${
            q.kind === "tour"
              ? `We've received your request to tour <strong>${esc(q.propertyTitle ?? "the property")}</strong>${tour ? ` on <strong>${tour}</strong>` : ""}. An agent will confirm the time with you shortly.`
              : `We've received your message${q.propertyTitle ? ` about <strong>${esc(q.propertyTitle)}</strong>` : ""}. An agent will get back to you within one business day.`
          }</p>
          ${q.propertyUrl ? `<p style="margin:22px 0 0"><a href="${q.propertyUrl}" style="display:inline-block;background:#121212;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600">View the property</a></p>` : ""}
          <p style="margin:22px 0 0;color:#6b6b6b;font-size:13px">Need anything sooner? Call us on +1 (408) 555-0100.</p>`,
        ),
      }),
    );
  }

  const results = await Promise.allSettled(tasks);
  const failed = results.filter((r) => r.status === "rejected") as PromiseRejectedResult[];
  for (const f of failed) console.error("[inquiry] email failed:", f.reason);
  return { sent: failed.length < results.length, failed: failed.length };
}
