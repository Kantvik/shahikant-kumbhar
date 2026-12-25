import Link from "next/link";
import { Mail, MapPin, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <div className="rounded-[3px] border border-[#D1D5DB] bg-white p-6 shadow-sm sm:p-8">
          <h1 className="border-b border-[#D1D5DB] pb-3 text-2xl font-bold text-[#17365D]">
            Contact &amp; Support
          </h1>
          <p className="mt-4 text-sm text-[#666666]">
            For question errata reports, technical issues with the CBT simulator, or institutional full-length paper contributions for GATE DA and GATE EC, please reach out using the details below.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[2px] border border-[#D1D5DB] bg-[#F3F4F6] p-4">
              <Mail className="h-5 w-5 text-[#1F4E79]" />
              <div className="mt-2 text-xs font-bold uppercase text-[#17365D]">Email</div>
              <div className="mt-1 text-sm text-[#222222]">support@gatecbt.local</div>
            </div>
            <div className="rounded-[2px] border border-[#D1D5DB] bg-[#F3F4F6] p-4">
              <ShieldCheck className="h-5 w-5 text-[#1F4E79]" />
              <div className="mt-2 text-xs font-bold uppercase text-[#17365D]">Exam Integrity</div>
              <div className="mt-1 text-sm text-[#222222]">DA &amp; EC Full-Length Only</div>
            </div>
            <div className="rounded-[2px] border border-[#D1D5DB] bg-[#F3F4F6] p-4">
              <MapPin className="h-5 w-5 text-[#1F4E79]" />
              <div className="mt-2 text-xs font-bold uppercase text-[#17365D]">Availability</div>
              <div className="mt-1 text-sm text-[#222222]">24×7 Online CBT Access</div>
            </div>
          </div>
          <div className="mt-6">
            <Link
              href="/"
              className="inline-block rounded-[2px] bg-[#1F4E79] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white hover:bg-[#17365D]"
            >
              Return Home
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
