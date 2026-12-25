"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  FileDown,
  FileText,
  ShieldCheck,
  X,
} from "lucide-react";
import type { MockTestSummaryDTO, PaperCode } from "@/lib/types";

interface HomeClientProps {
  daTests: MockTestSummaryDTO[];
  ecTests: MockTestSummaryDTO[];
}

export function HomeClient({ daTests, ecTests }: HomeClientProps) {
  const [selectedPaper, setSelectedPaper] = useState<PaperCode | null>(null);
  const modalTests = selectedPaper === "DA" ? daTests : selectedPaper === "EC" ? ecTests : [];

  return (
    <div>
      {/* Hero Banner */}
      <section className="border-b border-[#D1D5DB] bg-[#17365D] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded border border-white/25 bg-[#1F4E79] px-3 py-1 text-xs font-semibold tracking-wider uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              Official-Style GATE CBT Simulator • No Login Required
            </div>
            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
              Experience the Real GATE Examination Before the Actual Exam
            </h1>
            <p className="mt-4 text-base text-[#DBEAFE] sm:text-lg">
              Practice complete 3-hour GATE mock examinations with a realistic CBT interface.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#CFE2F3] sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#4ADE80]" />
                Exclusively Full-Length Papers (65 Qs / 100 Marks)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#4ADE80]" />
                Built-in Scientific Calculator
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#4ADE80]" />
                Complete Multi-Page PDF Report
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Two Prominent Examination Cards */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-2 border-b border-[#D1D5DB] pb-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-bold text-[#17365D] sm:text-2xl">
              Select Your Full-Length Examination
            </h2>
            <p className="text-sm text-[#666666]">
              Choose either GATE DA or GATE EC to view available 3-hour full-length mock papers and begin immediately as a Guest Candidate.
            </p>
          </div>
          <div className="text-xs font-semibold text-[#1F4E79]">
            {daTests.length + ecTests.length} Published Full-Length Papers
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* CARD 1: GATE DA */}
          <article
            id="gate-da"
            className="flex flex-col overflow-hidden rounded-[3px] border border-[#D1D5DB] bg-white shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between bg-[#17365D] px-6 py-4 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-[2px] border border-white/25 bg-[#1F4E79]">
                  <Database className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xs font-semibold tracking-wider text-[#CFE2F3] uppercase">
                    Paper Code: DA
                  </div>
                  <h3 className="text-xl font-bold">GATE DA</h3>
                </div>
              </div>
              <span className="rounded-[2px] bg-[#28A745] px-2.5 py-1 text-xs font-semibold">
                {daTests.length} {daTests.length === 1 ? "Paper" : "Papers"}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-6">
              <h4 className="text-lg font-bold text-[#222222]">
                Data Science and Artificial Intelligence
              </h4>
              <p className="mt-1.5 text-sm text-[#666666]">
                Full-length computer-based examination covering General Aptitude, Probability &amp; Statistics, Linear Algebra, Calculus &amp; Optimization, PDSA, DBMS, Machine Learning, and Artificial Intelligence.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 rounded-[2px] border border-[#D1D5DB] bg-[#EAF2F8] p-4 text-sm">
                <div className="flex items-center gap-2 font-semibold text-[#17365D]">
                  <Clock className="h-4 w-4 text-[#1F4E79]" />
                  180 Minutes
                </div>
                <div className="flex items-center gap-2 font-semibold text-[#17365D]">
                  <FileText className="h-4 w-4 text-[#1F4E79]" />
                  65 Questions
                </div>
                <div className="flex items-center gap-2 font-semibold text-[#17365D]">
                  <BookOpen className="h-4 w-4 text-[#1F4E79]" />
                  100 Marks
                </div>
                <div className="flex items-center gap-2 font-semibold text-[#17365D]">
                  <CheckCircle2 className="h-4 w-4 text-[#28A745]" />
                  MCQ, MSQ and NAT
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {daTests.map((t) => (
                  <Link
                    key={t.id}
                    href={`/exam/${t.id}/instructions`}
                    className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#D1D5DB] bg-[#F3F4F6] px-2.5 py-1 text-xs font-medium text-[#17365D] hover:border-[#1F4E79] hover:bg-[#EAF2F8]"
                  >
                    {t.code} ({t.examYear})
                  </Link>
                ))}
              </div>

              <div className="mt-6 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPaper("DA")}
                  className="flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#1F4E79] px-5 py-3 text-sm font-bold tracking-wide text-white uppercase transition-colors hover:bg-[#17365D]"
                >
                  START DA MOCK TEST
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </article>

          {/* CARD 2: GATE EC */}
          <article
            id="gate-ec"
            className="flex flex-col overflow-hidden rounded-[3px] border border-[#D1D5DB] bg-white shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between bg-[#17365D] px-6 py-4 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-[2px] border border-white/25 bg-[#1F4E79]">
                  <Cpu className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xs font-semibold tracking-wider text-[#CFE2F3] uppercase">
                    Paper Code: EC
                  </div>
                  <h3 className="text-xl font-bold">GATE EC</h3>
                </div>
              </div>
              <span className="rounded-[2px] bg-[#28A745] px-2.5 py-1 text-xs font-semibold">
                {ecTests.length} {ecTests.length === 1 ? "Paper" : "Papers"}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-6">
              <h4 className="text-lg font-bold text-[#222222]">
                Electronics and Communication Engineering
              </h4>
              <p className="mt-1.5 text-sm text-[#666666]">
                Full-length computer-based examination covering General Aptitude, Engineering Mathematics, Networks, Signals &amp; Systems, Electronic Devices, Analog &amp; Digital Circuits, Control, Communications, and Electromagnetics.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 rounded-[2px] border border-[#D1D5DB] bg-[#EAF2F8] p-4 text-sm">
                <div className="flex items-center gap-2 font-semibold text-[#17365D]">
                  <Clock className="h-4 w-4 text-[#1F4E79]" />
                  180 Minutes
                </div>
                <div className="flex items-center gap-2 font-semibold text-[#17365D]">
                  <FileText className="h-4 w-4 text-[#1F4E79]" />
                  65 Questions
                </div>
                <div className="flex items-center gap-2 font-semibold text-[#17365D]">
                  <BookOpen className="h-4 w-4 text-[#1F4E79]" />
                  100 Marks
                </div>
                <div className="flex items-center gap-2 font-semibold text-[#17365D]">
                  <CheckCircle2 className="h-4 w-4 text-[#28A745]" />
                  MCQ, MSQ and NAT
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {ecTests.map((t) => (
                  <Link
                    key={t.id}
                    href={`/exam/${t.id}/instructions`}
                    className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#D1D5DB] bg-[#F3F4F6] px-2.5 py-1 text-xs font-medium text-[#17365D] hover:border-[#1F4E79] hover:bg-[#EAF2F8]"
                  >
                    {t.code} ({t.examYear})
                  </Link>
                ))}
              </div>

              <div className="mt-6 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPaper("EC")}
                  className="flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#1F4E79] px-5 py-3 text-sm font-bold tracking-wide text-white uppercase transition-colors hover:bg-[#17365D]"
                >
                  START EC MOCK TEST
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </article>
        </div>

        {/* Standard Examination Structure & Platform Features */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <div className="rounded-[3px] border border-[#D1D5DB] bg-white p-5">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#17365D]">
              <FileText className="h-4 w-4 text-[#1F4E79]" />
              Exact GATE Structure &amp; Marking
            </div>
            <p className="text-sm leading-relaxed text-[#666666]">
              Every paper contains <strong className="text-[#222222]">65 questions (100 marks)</strong>: General Aptitude (10 Qs, 15 marks) and Technical Section (55 Qs, 85 marks). Official negative marking applies to MCQs only (<strong className="text-[#222222]">−1/3</strong> for 1-mark, <strong className="text-[#222222]">−2/3</strong> for 2-mark).
            </p>
          </div>
          <div className="rounded-[3px] border border-[#D1D5DB] bg-white p-5">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#17365D]">
              <Calculator className="h-4 w-4 text-[#1F4E79]" />
              Virtual Scientific Calculator
            </div>
            <p className="text-sm leading-relaxed text-[#666666]">
              Draggable, offline-capable scientific calculator with DEG/RAD modes, trigonometry, logarithms, exponentials, factorials, memory registers, and persistent state across all 65 questions.
            </p>
          </div>
          <div className="rounded-[3px] border border-[#D1D5DB] bg-white p-5">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#17365D]">
              <FileDown className="h-4 w-4 text-[#1F4E79]" />
              Multi-Page A4 PDF Reports
            </div>
            <p className="text-sm leading-relaxed text-[#666666]">
              Download a complete examination report including Cover &amp; Scorecard, Subject-Wise Analysis, Time Management metrics, and all 65 questions with full step-by-step solutions.
            </p>
          </div>
        </div>
      </section>

      {/* Full-Length Paper Selection Modal */}
      {selectedPaper && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Select GATE ${selectedPaper} full-length mock test`}
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-[3px] border border-[#17365D] bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#17365D] px-5 py-3.5 text-white">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#CFE2F3]">
                  Select Full-Length Examination Paper
                </div>
                <h3 className="text-lg font-bold">
                  GATE {selectedPaper} —{" "}
                  {selectedPaper === "DA"
                    ? "Data Science and Artificial Intelligence"
                    : "Electronics and Communication Engineering"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPaper(null)}
                className="rounded p-1.5 text-white hover:bg-white/15"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-3 overflow-y-auto p-5 cbt-scroll">
              {modalTests.length === 0 ? (
                <div className="rounded border border-[#D1D5DB] bg-[#F3F4F6] p-6 text-center text-sm text-[#666666]">
                  No published full-length GATE {selectedPaper} papers are available right now.
                </div>
              ) : (
                modalTests.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-col justify-between gap-4 rounded-[2px] border border-[#D1D5DB] bg-white p-4 hover:border-[#1F4E79] hover:bg-[#EAF2F8]/40 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-[2px] bg-[#17365D] px-2 py-0.5 text-[11px] font-bold text-white">
                          {t.code}
                        </span>
                        <span className="rounded-[2px] border border-[#D1D5DB] bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-semibold text-[#222222]">
                          Year {t.examYear}
                        </span>
                      </div>
                      <h4 className="mt-1.5 text-sm font-bold text-[#17365D]">
                        {t.title}
                      </h4>
                      <p className="mt-1 text-xs text-[#666666]">{t.description}</p>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs font-medium text-[#222222]">
                        <span>{t.durationMinutes} min</span>
                        <span>•</span>
                        <span>{t.totalQuestions} Questions</span>
                        <span>•</span>
                        <span>{t.totalMarks} Marks</span>
                        <span>•</span>
                        <span>GA: {t.gaMarks}M / Tech: {t.techMarks}M</span>
                      </div>
                    </div>
                    <Link
                      href={`/exam/${t.id}/instructions`}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[2px] bg-[#28A745] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white hover:bg-[#218838]"
                    >
                      Proceed
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#D1D5DB] bg-[#F3F4F6] px-5 py-3 text-xs text-[#666666]">
              <span>No login or registration required — starts as Guest Candidate.</span>
              <button
                type="button"
                onClick={() => setSelectedPaper(null)}
                className="rounded-[2px] border border-[#D1D5DB] bg-white px-3 py-1.5 font-semibold text-[#222222] hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
