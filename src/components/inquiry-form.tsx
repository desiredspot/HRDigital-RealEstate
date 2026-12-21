"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2 } from "lucide-react";
import { submitInquiry, type InquiryState } from "@/app/actions/inquiry";

const TIMES = ["11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
const fmt = (t: string) => {
  const [h] = t.split(":").map(Number) as [number];
  return `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? "PM" : "AM"}`;
};

function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="btn-dark w-full py-3.5 text-base">
      {pending ? "Sending…" : children}
    </button>
  );
}

export function InquiryForm({
  kind,
  propertyId,
  propertyTitle,
  propertySlug,
  allowTour = false,
}: {
  kind: "info" | "contact";
  propertyId?: string;
  propertyTitle?: string;
  propertySlug?: string;
  allowTour?: boolean;
}) {
  const [state, action] = useActionState<InquiryState, FormData>(submitInquiry, {});
  const [mode, setMode] = useState<"info" | "tour" | "contact">(kind);
  const [minDate, setMinDate] = useState("");
  const v = state.values ?? {};
  const e = state.fieldErrors ?? {};

  useEffect(() => {
    const t = new Date(Date.now() + 86_400_000);
    setMinDate(`${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`);
    // Open in tour mode when arriving via "Request a tour".
    if (allowTour && window.location.hash === "#tour") setMode("tour");
  }, [allowTour]);

  if (state.ok) {
    return (
      <div className="rounded-2xl bg-[#eef5ec] p-6 text-center">
        <CheckCircle2 className="mx-auto size-10 text-green-700" />
        <p className="mt-3 text-lg font-semibold">{mode === "tour" ? "Tour requested" : "Message sent"}</p>
        <p className="mt-1 text-sm text-muted">
          {mode === "tour" ? "The agent will confirm your tour time by email or phone, usually within a few hours." : "We'll get back to you within one business day."}
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      {allowTour && (
        <div className="grid grid-cols-2 gap-1 rounded-full bg-[#f3f1ee] p-1">
          {(["tour", "info"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-full py-2 text-sm font-medium ${mode === m ? "bg-white shadow-sm" : "text-muted"}`}
            >
              {m === "tour" ? "Request a tour" : "Ask a question"}
            </button>
          ))}
        </div>
      )}
      <input type="hidden" name="kind" value={mode} />
      {propertyId && <input type="hidden" name="propertyId" value={propertyId} />}
      {propertyTitle && <input type="hidden" name="propertyTitle" value={propertyTitle} />}
      {propertySlug && <input type="hidden" name="propertySlug" value={propertySlug} />}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      {state.error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}

      {mode === "tour" && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="tourDate">Date</label>
            <input id="tourDate" name="tourDate" type="date" min={minDate} defaultValue={v.tourDate ?? minDate} key={minDate} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="tourTime">Time</label>
            <select id="tourTime" name="tourTime" defaultValue={v.tourTime ?? "11:00"} className="input">
              {TIMES.map((t) => <option key={t} value={t}>{fmt(t)}</option>)}
            </select>
          </div>
          <Err e={e.tourDate} />
        </div>
      )}
      <div>
        <label className="label" htmlFor="name">Full name</label>
        <input id="name" name="name" autoComplete="name" defaultValue={v.name} className="input" />
        <Err e={e.name} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" defaultValue={v.email} className="input" />
          <Err e={e.email} />
        </div>
        <div>
          <label className="label" htmlFor="phone">Phone (optional)</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} className="input" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="message">{mode === "tour" ? "Anything we should know? (optional)" : "Message"}</label>
        <textarea
          id="message"
          name="message"
          rows={4}
          defaultValue={v.message ?? (mode === "info" && propertyTitle ? `Hi, I'm interested in "${propertyTitle}". Is it still available?` : "")}
          key={mode}
          className="input"
        />
        <Err e={e.message} />
      </div>
      <Submit>{mode === "tour" ? "Request tour" : "Send message"}</Submit>
      <p className="text-center text-xs text-muted">We only use your details to respond to this request.</p>
    </form>
  );
}

function Err({ e }: { e?: string[] }) {
  return e?.length ? <p className="col-span-2 mt-1 text-sm text-red-600">{e[0]}</p> : null;
}
