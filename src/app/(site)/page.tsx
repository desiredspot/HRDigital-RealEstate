import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getCities, getFeatured, getProperties } from "@/lib/data";
import { getCurrency } from "@/lib/currency-server";
import { formatPrice } from "@/lib/currency";
import { Header, MobileNav } from "@/components/header";
import { PropertyImage } from "@/components/property-image";
import { PropertyCard } from "@/components/property-card";
import { SaveButton } from "@/components/save-button";
import { SplitOptions } from "@/components/split-options";
import { SearchBar } from "@/components/search-bar";
import { Avatar } from "@/components/avatar";

export const revalidate = 60;

export default async function Home() {
  const [featured, latest, cities, currency] = await Promise.all([getFeatured(), getProperties({}, 7), getCities(), getCurrency()]);
  const rest = latest.filter((p) => p.id !== featured?.id).slice(0, 6);

  return (
    <>
      <section className="hero-bg pb-14">
        <Header />
        <MobileNav />
        <div className="mx-auto max-w-[1400px] px-5 sm:px-10">
          <h1 className="mt-4 text-4xl font-medium tracking-tight sm:text-5xl lg:text-[64px] lg:leading-[1.1]">
            Real estate for living and investments
          </h1>

          {featured && (
            <div className="mt-10 grid gap-4 lg:grid-cols-[1fr_400px]">
              <Link href={`/properties/${featured.slug}`} className="block">
                <PropertyImage
                  src={featured.images[0]?.url}
                  alt={featured.images[0]?.alt ?? featured.title}
                  sizes="(min-width: 1024px) 70vw, 100vw"
                  priority
                  className="aspect-[16/10] rounded-[28px] lg:aspect-auto lg:h-full lg:min-h-[480px]"
                />
              </Link>
              <aside className="flex flex-col rounded-[28px] bg-white p-7">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-lg leading-snug">
                    {featured.address.street},
                    <br />
                    {featured.address.city}, {featured.address.state} {featured.address.zip}
                  </p>
                  <SaveButton id={featured.id} />
                </div>
                <dl className="mt-7 grid grid-cols-3 gap-2">
                  {[
                    [featured.beds, "beds"],
                    [featured.baths, "baths"],
                    [featured.sqft.toLocaleString("en-US"), "sqft"],
                  ].map(([v, l]) => (
                    <div key={l}>
                      <dd className="text-3xl font-semibold">{v}</dd>
                      <dt className="text-muted">{l}</dt>
                    </div>
                  ))}
                </dl>
                <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-3xl font-semibold">
                    {formatPrice(featured.price, currency)}
                    {featured.status === "rent" && <span className="text-base font-normal text-muted">/mo</span>}
                  </p>
                  {featured.status === "sale" && <SplitOptions price={featured.price} currency={currency} />}
                </div>
                {featured.agent && (
                  <div className="mt-7 rounded-[22px] bg-[#f7f6f4] p-6">
                    <div className="flex items-start justify-between">
                      <Avatar name={featured.agent.name} photo={featured.agent.photo} />
                      <span className="text-sm text-muted">{featured.agent.title}</span>
                    </div>
                    <div className="mt-3 flex items-end justify-between gap-3">
                      <p className="text-lg leading-snug font-medium">{featured.agent.name}</p>
                      <Link href={`/properties/${featured.slug}#inquiry`} className="btn-soft border-ink/30 px-8">Contact</Link>
                    </div>
                  </div>
                )}
                <Link href={`/properties/${featured.slug}#tour`} className="btn-dark mt-auto flex-col gap-0 py-4 text-center lg:mt-7">
                  <span className="text-lg">Request a tour</span>
                  <span className="text-xs text-white/70">Earliest at 11:00 tomorrow</span>
                </Link>
              </aside>
            </div>
          )}

          <div className="mt-6">
            <SearchBar cities={cities} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-5 pt-20 sm:px-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-4xl font-medium tracking-tight sm:text-5xl">Latest in your area</h2>
          <Link href="/properties" className="btn-soft border-ink/30">View all <ChevronRight className="size-4" /></Link>
        </div>
        <div className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {rest.map((p, i) => (
            <div key={p.id} className={i === 2 ? "sm:col-span-2" : ""}>
              <PropertyCard p={p} currency={currency} wide={i === 2} />
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-5 pt-24 sm:px-10">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Buy a home", "Houses, condos and townhomes with verified details and transparent pricing.", "/properties?status=sale"],
            ["Rent a place", "Apartments and family homes ready to move in, with fast responses from our team.", "/properties?status=rent"],
            ["Invest commercially", "Offices and retail with tenants in place and numbers that make sense.", "/properties?type=commercial"],
          ].map(([t, d, h]) => (
            <Link key={t} href={h} className="group rounded-[28px] bg-[#f6f4f1] p-8 transition hover:bg-[#efece7]">
              <p className="text-2xl font-medium">{t}</p>
              <p className="mt-2 text-muted">{d}</p>
              <span className="mt-6 inline-flex items-center gap-1 font-medium">Browse <ChevronRight className="size-4 transition group-hover:translate-x-0.5" /></span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
