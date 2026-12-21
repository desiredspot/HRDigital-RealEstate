"use client";

import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { CURRENCIES, type Currency } from "@/lib/currency";

export function CurrencySelect({ value }: { value: Currency }) {
  const router = useRouter();
  return (
    <label className="relative inline-flex items-center rounded-full border border-ink/80 bg-white/60 pr-3 pl-4 text-[15px] font-medium">
      <span className="sr-only">Currency</span>
      <select
        value={value}
        onChange={(e) => {
          document.cookie = `currency=${e.target.value}; path=/; max-age=31536000; samesite=lax`;
          router.refresh();
        }}
        className="appearance-none bg-transparent py-2.5 pr-6 outline-none"
      >
        {Object.keys(CURRENCIES).map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 size-4" />
    </label>
  );
}
