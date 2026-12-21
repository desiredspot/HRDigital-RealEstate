import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PortableText } from "@portabletext/react";
import { ArrowLeft, Bath, BedDouble, CalendarDays, Check, Mail, MapPin, Maximize, Phone, Ruler } from "lucide-react";
import { getProperty, getSimilar } from "@/lib/data";
import { getCurrency } from "@/lib/currency-server";
import { formatPrice } from "@/lib/currency";
import { TYPE_LABEL } from "@/lib/types";
import { Header } from "@/components/header";
import { Gallery } from "@/components/gallery";
import { InquiryForm } from "@/components/inquiry-form";
import { PropertyCard } from "@/components/property-card";
import { SaveButton } from "@/components/save-button";
import { SplitOptions } from "@/components/split-options";
import { Avatar } from "@/components/avatar";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProperty(slug);
  if (!p) return { title: "Property not found" };
  return {
    title: `${p.address.street}, ${p.address.city}`,
    description: `${p.title}. ${p.beds ? `${p.beds} beds, ` : ""}${p.baths} baths, ${p.sqft.toLocaleString("en-US")} sqft in ${p.address.city}, ${p.address.state}.`,
    openGraph: { images: p.images[0] ? [p.images[0].url] : [] },
  };
}

export default async function PropertyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProperty(slug);
  if (!p) notFound();
  const [similar, currency] = await Promise.all([getSimilar(p), getCurrency()]);
  const fullAddress = `${p.address.street}, ${p.address.city}, ${p.address.state} ${p.address.zip ?? ""}`.trim();

  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1400px] px-5 sm:px-10">
        <Link href="/properties" className="inline-flex items-center gap-1.5 text-muted hover:text-ink">
          <ArrowLeft className="size-4" /> All properties
        </Link>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-ink px-3 py-1 text-xs font-medium text-white">{p.status === "rent" ? "For rent" : "For sale"}</span>
              <span className="rounded-full border border-line px-3 py-1 text-xs font-medium">{TYPE_LABEL[p.type]}</span>
            </div>
            <h1 className="mt-3 text-3xl font-medium tracking-tight sm:text-5xl">{p.title}</h1>
            <p className="mt-2 flex items-center gap-1.5 text-lg text-muted"><MapPin className="size-5" /> {fullAddress}</p>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-4xl font-semibold">
              {formatPrice(p.price, currency)}
              {p.status === "rent" && <span className="text-lg font-normal text-muted">/mo</span>}
            </p>
            <SaveButton id={p.id} />
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_420px]">
          <div className="min-w-0 space-y-10">
            <Gallery images={p.images} title={p.title} />

            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
              {p.beds > 0 && <Stat icon={BedDouble} v={String(p.beds)} l="Bedrooms" />}
              <Stat icon={Bath} v={String(p.baths)} l="Bathrooms" />
              <Stat icon={Maximize} v={p.sqft.toLocaleString("en-US")} l="Square feet" />
              {p.yearBuilt && <Stat icon={CalendarDays} v={String(p.yearBuilt)} l="Year built" />}
              {p.lotSize && <Stat icon={Ruler} v={p.lotSize.toLocaleString("en-US")} l="Lot (sqft)" />}
            </dl>

            <section>
              <h2 className="text-2xl font-medium">About this property</h2>
              <div className="prose mt-3 max-w-none space-y-4 text-lg leading-relaxed text-[#3a3a3a]">
                <PortableText value={p.description} />
              </div>
            </section>

            {p.features.length > 0 && (
              <section>
                <h2 className="text-2xl font-medium">Features</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <span className="grid size-7 place-items-center rounded-full bg-[#eef5ec]"><Check className="size-4 text-green-700" /></span>
                      {f}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {p.status === "sale" && p.type !== "commercial" && (
              <section className="rounded-[28px] border border-line p-7">
                <h2 className="mb-5 text-2xl font-medium">Split options: estimate your payment</h2>
                <SplitOptions price={p.price} currency={currency} trigger="inline" />
              </section>
            )}

            {p.lat !== undefined && p.lng !== undefined && (
              <section>
                <h2 className="text-2xl font-medium">Location</h2>
                <iframe
                  title={`Map of ${fullAddress}`}
                  loading="lazy"
                  className="mt-4 h-80 w-full rounded-[28px] border border-line"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${p.lng - 0.01},${p.lat - 0.006},${p.lng + 0.01},${p.lat + 0.006}&layer=mapnik&marker=${p.lat},${p.lng}`}
                />
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-sm font-medium underline underline-offset-4"
                >
                  Open in Google Maps
                </a>
              </section>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            {p.agent && (
              <div className="rounded-[28px] bg-[#f7f6f4] p-6">
                <div className="flex items-center gap-4">
                  <Avatar name={p.agent.name} photo={p.agent.photo} />
                  <div>
                    <p className="text-sm text-muted">{p.agent.title}</p>
                    <p className="text-lg font-medium">{p.agent.name}</p>
                  </div>
                </div>
                {p.agent.bio && <p className="mt-3 text-sm text-muted">{p.agent.bio}</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  {p.agent.phone && <a href={`tel:${p.agent.phone.replace(/[^\d+]/g, "")}`} className="btn-soft py-2 text-sm"><Phone className="size-4" /> {p.agent.phone}</a>}
                  {p.agent.email && <a href={`mailto:${p.agent.email}`} className="btn-soft py-2 text-sm"><Mail className="size-4" /> Email</a>}
                </div>
              </div>
            )}
            <div id="inquiry" className="scroll-mt-6 rounded-[28px] border border-line p-6">
              <span id="tour" className="block scroll-mt-6" />
              <InquiryForm kind="info" allowTour propertyId={p.id} propertySlug={p.slug} propertyTitle={`${p.title} (${p.address.street})`} />
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="pt-20">
            <h2 className="text-3xl font-medium tracking-tight">Similar properties</h2>
            <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((s) => <PropertyCard key={s.id} p={s} currency={currency} />)}
            </div>
          </section>
        )}
      </main>
    </>
  );
}

function Stat({ icon: Icon, v, l }: { icon: typeof Bath; v: string; l: string }) {
  return (
    <div className="rounded-[22px] bg-[#f6f4f1] p-5">
      <Icon className="size-5 text-muted" />
      <dd className="mt-3 text-2xl font-semibold">{v}</dd>
      <dt className="text-sm text-muted">{l}</dt>
    </div>
  );
}
