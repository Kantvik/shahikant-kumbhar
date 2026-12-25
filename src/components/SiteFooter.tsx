import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[#D1D5DB] bg-white text-[#666666] no-print">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs sm:flex-row sm:px-6 lg:px-8">
        <div>
          <span className="font-semibold text-[#17365D]">GATE CBT MOCK TEST</span>{" "}
          — Independent Full-Length Examination Simulator exclusively for GATE DA &amp; GATE EC.
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="hover:text-[#17365D]">
            Home
          </Link>
          <Link href="/history" className="hover:text-[#17365D]">
            Local History
          </Link>
          <Link href="/about" className="hover:text-[#17365D]">
            About
          </Link>
          <Link href="/contact" className="hover:text-[#17365D]">
            Contact
          </Link>
          <Link href="/admin" className="hover:text-[#17365D]">
            Admin Panel
          </Link>
        </div>
      </div>
    </footer>
  );
}
