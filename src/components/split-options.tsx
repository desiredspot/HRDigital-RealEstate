"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, X } from "lucide-react";
import { formatPrice, type Currency } from "@/lib/currency";

/** "Split options": a mortgage estimate for a sale listing. */
export function SplitOptions({ price, currency, trigger = "button" }: { price: number; currency: Currency; trigger?: "button" | "inline" }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [down, setDown] = useState(20);
  const [rate, setRate] = useState(6.5);
  const [years, setYears] = useState(30);

  const r = useMemo(() => {
    const loan = price * (1 - down / 100);
    const m = rate / 100 / 12;
    const n = years * 12;
    const monthly = m === 0 ? loan / n : (loan * m) / (1 - Math.pow(1 + m, -n));
    const tax = (price * 0.011) / 12; // ~1.1% property tax, typical for California
    const insurance = (price * 0.0035) / 12;
    return { loan, downAmt: price - loan, monthly, tax, insurance, total: monthly + tax + insurance };
  }, [price, down, rate, years]);

  useEffect(() => {
    const d = ref.current;
    const close = (e: MouseEvent) => e.target === d && d?.close();
    d?.addEventListener("click", close);
    return () => d?.removeEventListener("click", close);
  }, []);

  const body = (
    <div className="space-y-5">
      <Slider label="Down payment" value={down} min={5} max={60} step={1} suffix={`% · ${formatPrice(r.downAmt, currency)}`} onChange={setDown} />
      <Slider label="Interest rate" value={rate} min={2} max={10} step={0.125} suffix="%" onChange={setRate} />
      <div>
        <p className="label">Loan term</p>
        <div className="flex gap-2">
          {[15, 20, 30].map((y) => (
            <button key={y} type="button" onClick={() => setYears(y)} className={`btn flex-1 border ${years === y ? "border-ink bg-ink text-white" : "border-line"}`}>
              {y} years
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-2xl bg-[#f6f4f1] p-5">
        <p className="text-sm text-muted">Estimated monthly payment</p>
        <p className="text-3xl font-semibold">{formatPrice(r.total, currency)}<span className="text-base font-normal text-muted">/mo</span></p>
        <dl className="mt-3 grid grid-cols-2 gap-y-1 text-sm">
          <dt className="text-muted">Principal & interest</dt><dd className="text-right">{formatPrice(r.monthly, currency)}</dd>
          <dt className="text-muted">Property tax (est.)</dt><dd className="text-right">{formatPrice(r.tax, currency)}</dd>
          <dt className="text-muted">Home insurance (est.)</dt><dd className="text-right">{formatPrice(r.insurance, currency)}</dd>
          <dt className="text-muted">Loan amount</dt><dd className="text-right">{formatPrice(r.loan, currency)}</dd>
        </dl>
      </div>
      <p className="text-xs text-muted">An estimate only, not a loan offer. Taxes and insurance are typical figures; your lender will confirm actual costs.</p>
    </div>
  );

  if (trigger === "inline") return body;
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className="btn-soft border-ink/30 px-5">
        Split options <ChevronRight className="size-4" />
      </button>
      <dialog ref={ref} className="m-auto w-[min(520px,92vw)] rounded-[28px] p-0 backdrop:bg-black/40">
        <div className="p-7">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Split the cost</h2>
            <button type="button" aria-label="Close" onClick={() => ref.current?.close()} className="grid size-9 place-items-center rounded-full hover:bg-black/5">
              <X className="size-5" />
            </button>
          </div>
          <p className="-mt-3 mb-5 text-sm text-muted">Home price {formatPrice(price, currency)}</p>
          {body}
        </div>
      </dialog>
    </>
  );
}

function Slider(p: { label: string; value: number; min: number; max: number; step: number; suffix: string; onChange: (n: number) => void }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="font-medium">{p.label}</span>
        <span>{p.value}{p.suffix}</span>
      </div>
      <input type="range" min={p.min} max={p.max} step={p.step} value={p.value} onChange={(e) => p.onChange(Number(e.target.value))} className="w-full accent-black" />
    </div>
  );
}
