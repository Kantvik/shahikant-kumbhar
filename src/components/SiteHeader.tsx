"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#gate-da", label: "GATE DA" },
  { href: "/#gate-ec", label: "GATE EC" },
  { href: "/history", label: "Local History" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#0f2642] bg-[#17365D] text-white shadow-sm no-print">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 focus:outline-none">
          <div className="flex h-10 w-10 items-center justify-center rounded border border-white/25 bg-[#1F4E79]">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div className="leading-tight">
            <div className="text-base font-bold tracking-wide sm:text-lg">
              GATE CBT MOCK TEST
            </div>
            <div className="text-[11px] font-medium tracking-wider text-[#CFE2F3] uppercase">
              Full-Length Examination Portal • DA &amp; EC
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href.split("#")[0]) && link.href !== "/#gate-da" && link.href !== "/#gate-ec";
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#1F4E79] text-white"
                    : "text-[#E5EEF7] hover:bg-white/10 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/admin"
            className="ml-2 rounded border border-white/30 px-3 py-1.5 text-xs font-semibold tracking-wide text-white uppercase hover:bg-white/10"
          >
            Admin
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded p-2 text-white hover:bg-white/10 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/15 bg-[#132d4e] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded px-3 py-2 text-sm font-medium text-white hover:bg-white/10"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="mt-1 rounded border border-white/25 px-3 py-2 text-center text-xs font-semibold uppercase tracking-wide text-white"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
