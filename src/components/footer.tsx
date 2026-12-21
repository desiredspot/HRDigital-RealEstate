import Link from "next/link";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 py-14 sm:px-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-white/60">Homes, rentals and commercial space across the Bay Area, with local agents who answer.</p>
        </div>
        <div>
          <p className="font-semibold">Explore</p>
          <ul className="mt-3 space-y-2 text-white/60">
            <li><Link href="/properties?status=sale" className="hover:text-white">Buy</Link></li>
            <li><Link href="/properties?status=rent" className="hover:text-white">Rent</Link></li>
            <li><Link href="/properties?type=commercial" className="hover:text-white">Commercial</Link></li>
            <li><Link href="/about" className="hover:text-white">About us</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold">Contact</p>
          <ul className="mt-3 space-y-2 text-white/60">
            <li>hello@hrdigital-estates.dev</li>
            <li>+1 (408) 555-0100</li>
            <li><Link href="/contact" className="hover:text-white">Send a message</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/10 py-5 text-center text-sm text-white/50">
        © {new Date().getFullYear()} HRDigital-Estates. Prices in currencies other than USD are approximate.
      </p>
    </footer>
  );
}
