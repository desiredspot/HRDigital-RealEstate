import Link from "next/link";
import { Header } from "@/components/header";
import { Avatar } from "@/components/avatar";
import { SAMPLE_AGENTS } from "@/lib/sample-data";
import { client } from "@/sanity/client";
import { imageUrl } from "@/sanity/client";
import type { Agent } from "@/lib/types";

export const metadata = { title: "About" };
export const revalidate = 300;

async function getAgents(): Promise<Agent[]> {
  if (!client) return SAMPLE_AGENTS;
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows = await client.fetch<any[]>(`*[_type == "agent"] | order(name asc){ "id": _id, name, "title": coalesce(title, "Agent"), phone, email, photo, bio }`, {}, { next: { revalidate: 300 } });
    return rows.map((a) => ({ ...a, photo: imageUrl(a.photo, 200) }));
  } catch (e) {
    console.error("[about] could not load agents from Sanity", e);
    return [];
  }
}

export default async function AboutPage() {
  const agents = await getAgents();
  return (
    <>
      <div className="hero-bg pb-16">
        <Header />
        <div className="mx-auto max-w-[1400px] px-5 sm:px-10">
          <h1 className="mt-4 max-w-3xl text-4xl font-medium tracking-tight sm:text-6xl">A local team for buying, renting and investing.</h1>
          <p className="mt-6 max-w-2xl text-lg text-muted">
            HRDigital-Estates helps families and businesses across the Bay Area find the right property, with honest pricing advice and agents who pick up the phone.
          </p>
        </div>
      </div>
      <main className="mx-auto max-w-[1400px] px-5 pt-16 sm:px-10">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ["Verified listings", "Every listing is checked by an agent before it goes live."],
            ["Fast responses", "Tour requests and questions are answered within a business day."],
            ["Clear numbers", "Payment estimates and comparable sales on every home."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-[28px] bg-[#f6f4f1] p-8">
              <p className="text-2xl font-medium">{t}</p>
              <p className="mt-2 text-muted">{d}</p>
            </div>
          ))}
        </div>
        <h2 className="mt-20 text-3xl font-medium tracking-tight">Meet the agents</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((a) => (
            <div key={a.id} className="rounded-[28px] border border-line p-7">
              <Avatar name={a.name} photo={a.photo} size={64} />
              <p className="mt-4 text-xl font-medium">{a.name}</p>
              <p className="text-sm text-muted">{a.title}</p>
              {a.bio && <p className="mt-3 text-muted">{a.bio}</p>}
              {a.email && <a href={`mailto:${a.email}`} className="mt-4 inline-block font-medium underline underline-offset-4">{a.email}</a>}
            </div>
          ))}
        </div>
        <div className="mt-16 rounded-[28px] bg-ink p-10 text-white sm:p-14">
          <p className="text-3xl font-medium">Thinking of selling?</p>
          <p className="mt-2 max-w-xl text-white/70">Get a free valuation and a marketing plan for your property.</p>
          <Link href="/contact" className="btn mt-6 bg-white text-ink hover:bg-white/90">Talk to an agent</Link>
        </div>
      </main>
    </>
  );
}
