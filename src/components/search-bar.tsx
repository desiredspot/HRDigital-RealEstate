import { Building2, DollarSign, MapPin, Maximize2, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { TYPE_LABEL } from "@/lib/types";

export const PRICE_RANGES: [string, string][] = [
  ["", "Any price"],
  ["0-5000", "Rentals up to $5,000/mo"],
  ["5000-20000", "Rentals $5,000–$20,000/mo"],
  ["0-1000000", "Under $1M"],
  ["1000000-2000000", "$1M – $2M"],
  ["2000000-5000000", "$2M – $5M"],
  ["5000000-", "$5M +"],
];

type Values = { q?: string; type?: string; price?: string; beds?: string };

export function SearchBar({ cities, values = {} }: { cities: string[]; values?: Values }) {
  return (
    <form action="/properties" className="flex flex-col gap-2.5 rounded-[28px] bg-white p-3 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.25)] lg:flex-row">
      <Field icon={MapPin} label="Location">
        <input name="q" list="cities" defaultValue={values.q} placeholder="City, ZIP or street" className="w-full bg-transparent text-lg font-medium outline-none placeholder:text-muted/60" />
        <datalist id="cities">{cities.map((c) => <option key={c} value={c} />)}</datalist>
      </Field>
      <Field icon={Building2} label="Property type">
        <select name="type" defaultValue={values.type ?? ""} className="w-full appearance-none bg-transparent text-lg font-medium outline-none">
          <option value="">Any type</option>
          {Object.entries(TYPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </Field>
      <Field icon={DollarSign} label="Price">
        <select name="price" defaultValue={values.price ?? ""} className="w-full appearance-none bg-transparent text-lg font-medium outline-none">
          {PRICE_RANGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </Field>
      <Field icon={Maximize2} label="Bedrooms">
        <select name="beds" defaultValue={values.beds ?? ""} className="w-full appearance-none bg-transparent text-lg font-medium outline-none">
          <option value="">Any</option>
          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+</option>)}
        </select>
      </Field>
      <Link href="/properties#filters" className="flex items-center justify-center gap-3 rounded-full border border-line px-6 py-3 text-[15px] hover:border-ink/50">
        <SlidersHorizontal className="size-5" strokeWidth={1.6} /> More
      </Link>
      <button className="btn-dark px-12 py-4 text-lg">Search</button>
    </form>
  );
}

function Field({ icon: Icon, label, children }: { icon: typeof MapPin; label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-1 cursor-text items-center gap-4 rounded-full border border-line px-6 py-2.5 focus-within:border-ink/50">
      <Icon className="size-6 shrink-0" strokeWidth={1.5} />
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-muted">{label}</span>
        {children}
      </span>
    </label>
  );
}
