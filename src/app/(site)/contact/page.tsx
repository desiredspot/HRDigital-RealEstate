import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Header } from "@/components/header";
import { InquiryForm } from "@/components/inquiry-form";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <div className="hero-bg pb-16">
        <Header />
        <div className="mx-auto grid max-w-[1400px] gap-10 px-5 pt-4 sm:px-10 lg:grid-cols-[1fr_520px]">
          <div>
            <h1 className="text-4xl font-medium tracking-tight sm:text-6xl">Let’s talk</h1>
            <p className="mt-4 max-w-lg text-lg text-muted">
              Buying, selling, renting or investing, tell us what you’re looking for and an agent will get back to you within one business day.
            </p>
            <ul className="mt-10 space-y-5 text-lg">
              <li className="flex items-center gap-4"><Phone className="size-5" /> +1 (408) 555-0100</li>
              <li className="flex items-center gap-4"><Mail className="size-5" /> hello@hrdigital-estates.dev</li>
              <li className="flex items-center gap-4"><MapPin className="size-5" /> 150 Almaden Blvd, San Jose, CA 95113</li>
              <li className="flex items-center gap-4"><Clock className="size-5" /> Mon–Sat, 9 AM – 6 PM</li>
            </ul>
          </div>
          <div className="rounded-[28px] bg-white p-7 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.25)]">
            <InquiryForm kind="contact" />
          </div>
        </div>
      </div>
    </>
  );
}
