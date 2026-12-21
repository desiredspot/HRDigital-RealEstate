import Link from "next/link";
import { getCities, getProperties } from "@/lib/data";
import { getCurrency } from "@/lib/currency-server";
import { parseFilters, type SearchParams } from "@/lib/filters";
import { TYPE_LABEL } from "@/lib/types";
import { Header, MobileNav } from "@/components/header";
import { PropertyCard } from "@/components/property-card";
import { SearchBar } from "@/components/search-bar";

export const metadata = { title: "Properties" };

export default async function PropertiesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const f = parseFilters(sp);
  const [list, cities, currency] = await Promise.all([getProperties(f), getCities(), getCurrency()]);

  const heading = f.status === "rent" ? "Properties for rent" : f.type ? `${TYPE_LABEL[f.type]}s` : f.status === "sale" ? "Properties for sale" : "All properties";

  return (
    <>
      <section className="hero-bg pb-10">
        <Header />
        <MobileNav />
        <div className="mx-auto max-w-[1400px] px-5 sm:px-10">
          <h1 className="mt-2 text-4xl font-medium tracking-tight sm:text-5xl">{heading}</h1>
          <p className="mt-2 text-muted">
            {list.length} {list.length === 1 ? "listing" : "listings"}
            {f.q && <> matching “{f.q}”</>}
          </p>
          <div className="mt-6">
            <SearchBar cities={cities} values={{ q: sp.q, type: sp.type, price: sp.price, beds: sp.beds }} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-5 pt-8 sm:px-10">
        <form id="filters" className="flex flex-wrap items-end gap-3 rounded-[22px] border border-line p-4">
          {/* keep the main search values */}
          {sp.q && <input type="hidden" name="q" value={sp.q} />}
          {sp.type && <input type="hidden" name="type" value={sp.type} />}
          <Select name="status" label="Listing" value={sp.status} options={[["", "Buy or rent"], ["sale", "For sale"], ["rent", "For rent"]]} />
          <Num name="min" label="Min price (USD)" value={sp.min} />
          <Num name="max" label="Max price (USD)" value={sp.max} />
          <Select name="beds" label="Bedrooms" value={sp.beds} options={[["", "Any"], ...[1, 2, 3, 4, 5].map((n) => [String(n), `${n}+`] as [string, string])]} />
          <Select name="baths" label="Bathrooms" value={sp.baths} options={[["", "Any"], ...[1, 2, 3, 4].map((n) => [String(n), `${n}+`] as [string, string])]} />
          <Select
            name="sort"
            label="Sort by"
            value={sp.sort}
            options={[["newest", "Newest"], ["price_asc", "Price: low to high"], ["price_desc", "Price: high to low"], ["sqft", "Largest"]]}
          />
          <button className="btn-dark py-3">Apply</button>
          <Link href="/properties" className="btn-soft py-3">Clear</Link>
        </form>

        {list.length ? (
          <div className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((p) => <PropertyCard key={p.id} p={p} currency={currency} />)}
          </div>
        ) : (
          <div className="mt-10 rounded-[28px] bg-[#f6f4f1] p-14 text-center">
            <p className="text-xl font-medium">No properties match these filters.</p>
            <p className="mt-1 text-muted">Try a wider price range or another location.</p>
            <Link href="/properties" className="btn-dark mt-6">Show all properties</Link>
          </div>
        )}
      </section>
    </>
  );
}

function Select({ name, label, value, options }: { name: string; label: string; value?: string; options: [string, string][] }) {
  return (
    <div className="min-w-36">
      <label className="label" htmlFor={name}>{label}</label>
      <select id={name} name={name} defaultValue={value ?? options[0]![0]} className="input py-2.5">
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}

function Num({ name, label, value }: { name: string; label: string; value?: string }) {
  return (
    <div className="w-40">
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} type="number" min={0} step={1000} defaultValue={value} className="input py-2.5" />
    </div>
  );
}
