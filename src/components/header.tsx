import Link from "next/link";
import { getCurrency } from "@/lib/currency-server";
import { CurrencySelect } from "./currency-select";
import { Logo } from "./logo";

const NAV = [
  ["Condos", "/properties?type=condo"],
  ["Houses", "/properties?type=house"],
  ["Commercial", "/properties?type=commercial"],
  ["For rent", "/properties?status=rent"],
] as const;

export async function Header() {
  const currency = await getCurrency();
  return (
    <header className="mx-auto flex max-w-[1400px] items-center gap-6 px-5 py-6 sm:px-10">
      <Link href="/" aria-label="HRDigital-Estates home">
        <Logo />
      </Link>
      <nav className="mx-auto hidden items-center gap-9 text-[17px] lg:flex">
        {NAV.map(([l, h]) => (
          <Link key={l} href={h} className="hover:opacity-60">{l}</Link>
        ))}
        <span className="size-1 rounded-full bg-ink" aria-hidden />
        <Link href="/about" className="hover:opacity-60">About</Link>
        <Link href="/contact" className="hover:opacity-60">Contact</Link>
      </nav>
      <div className="ml-auto flex items-center gap-3 lg:ml-0">
        <CurrencySelect value={currency} />
        <Link href="/studio" className="btn-dark hidden sm:inline-flex">Log in</Link>
      </div>
    </header>
  );
}

export function MobileNav() {
  return (
    <nav className="flex gap-5 overflow-x-auto px-5 pb-2 text-[15px] lg:hidden">
      {NAV.map(([l, h]) => (
        <Link key={l} href={h} className="whitespace-nowrap">{l}</Link>
      ))}
      <Link href="/about">About</Link>
      <Link href="/contact">Contact</Link>
    </nav>
  );
}
