import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <div className="rounded-[3px] border border-[#D1D5DB] bg-white p-6 shadow-sm sm:p-8">
          <h1 className="border-b border-[#D1D5DB] pb-3 text-2xl font-bold text-[#17365D]">
            About GATE CBT MOCK TEST
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#222222]">
            <strong>GATE CBT MOCK TEST</strong> is a dedicated full-length computer-based examination simulator built exclusively for two GATE papers:
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-6 text-sm text-[#222222]">
            <li><strong>GATE DA</strong> — Data Science and Artificial Intelligence</li>
            <li><strong>GATE EC</strong> — Electronics and Communication Engineering</li>
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-[#666666]">
            Our platform deliberately avoids distractions such as chapter-wise quizzes, daily streaks, student logins, or paywalls. Candidates can immediately select a full-length 180-minute, 65-question, 100-mark paper, read official-style instructions, use an offline scientific calculator, and receive a complete multi-page PDF examination report after submission.
          </p>
          <div className="mt-6 rounded-[2px] border border-[#D1D5DB] bg-[#EAF2F8] p-4 text-xs text-[#17365D]">
            <strong>Disclaimer:</strong> This portal is an independent mock examination simulator designed for preparation and practice. It is not affiliated with IIT, IISc, or the official GATE organizing body.
          </div>
          <div className="mt-6">
            <Link
              href="/"
              className="inline-block rounded-[2px] bg-[#1F4E79] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white hover:bg-[#17365D]"
            >
              Back to Examinations
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
