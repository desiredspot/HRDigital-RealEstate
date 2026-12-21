"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useClient, IntentButton, type Tool } from "sanity";
import { useRouter } from "sanity/router";
import { Badge, Box, Button, Card, Container, Flex, Grid, Heading, Select, Spinner, Stack, Text, TextInput } from "@sanity/ui";
import { useToast } from "@sanity/ui/toast";
import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { SearchIcon } from "@sanity/icons/Search";
import { BellIcon } from "@sanity/icons/Bell";

type Lead = {
  _id: string;
  status?: "new" | "contacted" | "closed";
  kind?: "info" | "tour" | "contact";
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  tourDate?: string;
  tourTime?: string;
  submittedAt?: string;
  _createdAt: string;
  notes?: string;
  propertyTitle?: string;
  property?: { title?: string; slug?: string } | null;
  agent?: string | null;
};

const QUERY = `*[_type == "inquiry" && !(_id in path("drafts.**"))] | order(coalesce(submittedAt, _createdAt) desc)[0...500]{
  _id, status, kind, name, email, phone, message, tourDate, tourTime, submittedAt, _createdAt, notes, propertyTitle,
  "property": property->{ title, "slug": slug.current },
  "agent": property->agent->name
}`;

const KIND: Record<string, { label: string; tone: "primary" | "positive" | "default" }> = {
  tour: { label: "Tour", tone: "positive" },
  info: { label: "Question", tone: "primary" },
  contact: { label: "Contact", tone: "default" },
};
const STATUS_TONE = { new: "caution", contacted: "primary", closed: "positive" } as const;

function ago(iso?: string) {
  if (!iso) return "";
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function tourLabel(date?: string, time?: string) {
  if (!date) return "";
  const d = new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  if (!time) return d;
  const [h] = time.split(":").map(Number) as [number];
  return `${d}, ${h > 12 ? h - 12 : h}:00 ${h >= 12 ? "PM" : "AM"}`;
}

function LeadsDashboard() {
  const client = useClient({ apiVersion: "2025-01-01" });
  const router = useRouter();
  const toast = useToast();
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [status, setStatus] = useState("all");
  const [kind, setKind] = useState("all");
  const [q, setQ] = useState("");
  const [live, setLive] = useState(false);
  const [, tick] = useState(0);
  const known = useRef<Set<string>>(new Set());
  const [notifyOn, setNotifyOn] = useState(typeof Notification !== "undefined" && Notification.permission === "granted");

  const load = useCallback(async () => {
    const rows = await client.fetch<Lead[]>(QUERY);
    setLeads(rows);
    return rows;
  }, [client]);

  // Initial load, then live updates whenever any inquiry is created or changed.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    load().then((rows) => rows.forEach((r) => known.current.add(r._id)));
    const sub = client
      .listen(`*[_type == "inquiry"]`, {}, { includeResult: true, visibility: "query", events: ["welcome", "mutation", "reconnect"] })
      .subscribe((ev) => {
        if (ev.type === "welcome") return setLive(true);
        if (ev.type === "reconnect") return setLive(false);
        if (ev.type !== "mutation") return;
        setLive(true);
        const doc = ev.result as Lead | undefined;
        if (ev.transition === "appear" && doc && !doc._id.startsWith("drafts.") && !known.current.has(doc._id)) {
          known.current.add(doc._id);
          const title = `New ${KIND[doc.kind ?? "info"]?.label.toLowerCase() ?? "lead"}: ${doc.name ?? "someone"}`;
          toast.push({ status: "info", title, description: doc.propertyTitle ?? doc.email, duration: 8000 });
          if (typeof Notification !== "undefined" && Notification.permission === "granted") {
            new Notification(title, { body: doc.propertyTitle ?? doc.message ?? "" });
          }
        }
        clearTimeout(timer);
        timer = setTimeout(load, 400); // let the query index catch up
      });
    const clock = setInterval(() => tick((n) => n + 1), 60_000); // refresh "x min ago"
    return () => {
      sub.unsubscribe();
      clearInterval(clock);
      clearTimeout(timer);
    };
  }, [client, load, toast]);

  // Links from alert emails: /studio/leads?open=<id>
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("open");
    if (id) router.navigateIntent("edit", { id, type: "inquiry" });
  }, [router]);

  const setLeadStatus = async (id: string, next: string) => {
    setLeads((ls) => ls?.map((l) => (l._id === id ? { ...l, status: next as Lead["status"] } : l)) ?? null);
    try {
      await client.patch(id).set({ status: next }).commit();
    } catch {
      toast.push({ status: "error", title: "Couldn't update status. Check your permissions." });
      load();
    }
  };

  const stats = useMemo(() => {
    const ls = leads ?? [];
    const weekAgo = Date.now() - 7 * 86400_000;
    const today = new Date().toISOString().slice(0, 10);
    return {
      newCount: ls.filter((l) => (l.status ?? "new") === "new").length,
      week: ls.filter((l) => new Date(l.submittedAt ?? l._createdAt).getTime() > weekAgo).length,
      tours: ls.filter((l) => l.kind === "tour" && l.status !== "closed" && (l.tourDate ?? "") >= today).length,
      closed: ls.filter((l) => l.status === "closed").length,
    };
  }, [leads]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (leads ?? []).filter(
      (l) =>
        (status === "all" || (l.status ?? "new") === status) &&
        (kind === "all" || l.kind === kind) &&
        (!term || [l.name, l.email, l.phone, l.message, l.property?.title, l.propertyTitle].join(" ").toLowerCase().includes(term)),
    );
  }, [leads, status, kind, q]);

  return (
    <Box padding={[3, 4, 5]} style={{ height: "100%", overflow: "auto" }}>
      <Container width={5}>
        <Flex align="center" justify="space-between" wrap="wrap" gap={3}>
          <Flex align="center" gap={3}>
            <Heading size={3}>Leads</Heading>
            <Badge tone={live ? "positive" : "default"} padding={2} radius={5}>
              {live ? "● Live" : "Connecting…"}
            </Badge>
          </Flex>
          {typeof Notification !== "undefined" && !notifyOn && (
            <Button
              icon={BellIcon}
              mode="ghost"
              text="Enable desktop alerts"
              onClick={async () => setNotifyOn((await Notification.requestPermission()) === "granted")}
            />
          )}
        </Flex>

        <Grid gridTemplateColumns={[2, 2, 4]} gap={3} marginTop={4}>
          {[
            ["New, needs reply", stats.newCount, "caution"],
            ["Upcoming tours", stats.tours, "positive"],
            ["Last 7 days", stats.week, "default"],
            ["Closed", stats.closed, "default"],
          ].map(([label, value, tone]) => (
            <Card key={label as string} padding={4} radius={3} shadow={1} tone={tone as "default"}>
              <Stack gap={3}>
                <Text size={1} muted>{label}</Text>
                <Text size={4} weight="bold">{value}</Text>
              </Stack>
            </Card>
          ))}
        </Grid>

        <Flex gap={2} marginTop={4} wrap="wrap">
          <Box flex={1} style={{ minWidth: 220 }}>
            <TextInput icon={SearchIcon} placeholder="Search name, email, phone, property…" value={q} onChange={(e) => setQ(e.currentTarget.value)} />
          </Box>
          <Select value={status} onChange={(e) => setStatus(e.currentTarget.value)} style={{ minWidth: 150 }}>
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="closed">Closed</option>
          </Select>
          <Select value={kind} onChange={(e) => setKind(e.currentTarget.value)} style={{ minWidth: 150 }}>
            <option value="all">All types</option>
            <option value="tour">Tour requests</option>
            <option value="info">Property questions</option>
            <option value="contact">General contact</option>
          </Select>
        </Flex>

        <Stack gap={2} marginTop={4}>
          {leads === null && (
            <Flex justify="center" padding={6}><Spinner muted /></Flex>
          )}
          {leads && filtered.length === 0 && (
            <Card padding={6} radius={3} tone="transparent" border>
              <Text align="center" muted>No leads match. New enquiries from the website appear here instantly.</Text>
            </Card>
          )}
          {filtered.map((l) => {
            const st = l.status ?? "new";
            const prop = l.property?.title ?? l.propertyTitle;
            const wa = l.phone ? `https://wa.me/${l.phone.replace(/[^\d]/g, "")}` : null;
            return (
              <Card key={l._id} padding={4} radius={3} shadow={1} tone={st === "new" ? "caution" : "default"}>
                <Flex gap={4} wrap="wrap" align="flex-start">
                  <Stack gap={3} flex={2} style={{ minWidth: 220 }}>
                    <Flex gap={2} align="center" wrap="wrap">
                      <Text weight="semibold" size={2}>{l.name ?? "Unknown"}</Text>
                      <Badge tone={KIND[l.kind ?? "info"]?.tone ?? "default"}>{KIND[l.kind ?? "info"]?.label ?? l.kind}</Badge>
                      <Text size={1} muted>{ago(l.submittedAt ?? l._createdAt)}</Text>
                    </Flex>
                    <Text size={1}>
                      {l.email && <a href={`mailto:${l.email}`}>{l.email}</a>}
                      {l.phone && <> · <a href={`tel:${l.phone}`}>{l.phone}</a></>}
                      {wa && <> · <a href={wa} target="_blank" rel="noreferrer">WhatsApp</a></>}
                    </Text>
                    {prop && <Text size={1} muted>🏠 {prop}{l.agent ? ` · Agent: ${l.agent}` : ""}</Text>}
                    {l.kind === "tour" && l.tourDate && <Text size={1}>📅 <strong>{tourLabel(l.tourDate, l.tourTime)}</strong></Text>}
                    {l.message && <Text size={1} muted style={{ whiteSpace: "pre-wrap" }}>“{l.message}”</Text>}
                    {l.notes && <Text size={1}>📝 {l.notes}</Text>}
                  </Stack>
                  <Stack gap={2} style={{ minWidth: 170 }}>
                    <Badge tone={STATUS_TONE[st]} padding={2} style={{ textAlign: "center" }}>{st.toUpperCase()}</Badge>
                    <Select fontSize={1} value={st} onChange={(e) => setLeadStatus(l._id, e.currentTarget.value)}>
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="closed">Closed</option>
                    </Select>
                    {l.email && st === "new" && (
                      <Button
                        as="a"
                        href={`mailto:${l.email}?subject=${encodeURIComponent(`Re: ${prop ?? "your enquiry"}`)}`}
                        onClick={() => setLeadStatus(l._id, "contacted")}
                        text="Reply & mark contacted"
                        tone="primary"
                        fontSize={1}
                      />
                    )}
                    <IntentButton intent="edit" params={{ id: l._id, type: "inquiry" }} text="Open & add notes" mode="ghost" />
                  </Stack>
                </Flex>
              </Card>
            );
          })}
        </Stack>
      </Container>
    </Box>
  );
}

export const leadsTool: Tool = {
  name: "leads",
  title: "Leads",
  icon: EnvelopeIcon,
  component: LeadsDashboard,
};
