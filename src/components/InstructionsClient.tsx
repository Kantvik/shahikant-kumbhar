"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  Clock,
  FileText,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { getOrCreateAnonymousId, roundTo } from "@/lib/utils";
import type { MockTestSummaryDTO } from "@/lib/types";

interface InstructionsClientProps {
  test: MockTestSummaryDTO;
}

export function InstructionsClient({ test }: InstructionsClientProps) {
  const router = useRouter();
  const [accepted, setAccepted] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    if (!accepted || starting) return;
    setStarting(true);
    setError(null);
    try {
      const anonymousId = getOrCreateAnonymousId();
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ testId: test.id, anonymousId }),
      });
      const data = await res.json();
      if (!res.ok || !data.attempt?.id) {
        throw new Error(data.error || "Unable to start examination session.");
      }
      // Enter strict fullscreen immediately on user gesture
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
      } catch {
        // Fallback gate inside CBT screen will require fullscreen before showing questions
      }
      router.push(`/exam/${test.id}/attempt/${data.attempt.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start examination.");
      setStarting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="overflow-hidden rounded-[3px] border border-[#D1D5DB] bg-white shadow-sm">
        {/* Banner */}
        <div className="bg-[#17365D] px-6 py-4 text-white">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#CFE2F3]">
                General Examination Instructions • Paper Code: {test.paperCode}
              </div>
              <h1 className="mt-1 text-xl font-bold sm:text-2xl">{test.title}</h1>
            </div>
            <span className="rounded-[2px] border border-white/25 bg-[#1F4E79] px-3 py-1 text-xs font-bold">
              {test.code}
            </span>
          </div>
        </div>

        {/* Metadata Strip */}
        <div className="grid grid-cols-2 gap-3 border-b border-[#D1D5DB] bg-[#EAF2F8] px-6 py-4 text-sm sm:grid-cols-4">
          <div>
            <div className="text-[11px] font-semibold uppercase text-[#666666]">Paper</div>
            <div className="font-bold text-[#17365D]">GATE {test.paperCode}</div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase text-[#666666]">Duration</div>
            <div className="flex items-center gap-1 font-bold text-[#17365D]">
              <Clock className="h-3.5 w-3.5" /> {test.durationMinutes} Minutes
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase text-[#666666]">Total Questions</div>
            <div className="flex items-center gap-1 font-bold text-[#17365D]">
              <FileText className="h-3.5 w-3.5" /> {test.totalQuestions} Questions
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase text-[#666666]">Maximum Marks</div>
            <div className="font-bold text-[#17365D]">{test.totalMarks} Marks</div>
          </div>
        </div>

        {/* Scrollable Instructions Body */}
        <div className="space-y-6 p-6 text-sm leading-relaxed text-[#222222]">
          <section>
            <h2 className="mb-2 text-base font-bold text-[#17365D]">
              1. Paper Structure &amp; Sections
            </h2>
            <p className="text-[#444444]">
              This is a full-length <strong>GATE {test.paperCode} ({test.paperName})</strong> computer-based examination consisting of two sections totaling <strong>{test.totalQuestions} questions</strong> and <strong>{test.totalMarks} marks</strong>:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-6 text-[#333333]">
              <li>
                <strong>General Aptitude (GA):</strong> Questions 1–{test.gaQuestions} ({test.gaQuestions} questions, {test.gaMarks} marks)
              </li>
              <li>
                <strong>Technical Section:</strong> Questions {test.gaQuestions + 1}–{test.totalQuestions} ({test.techQuestions} questions, {test.techMarks} marks)
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-base font-bold text-[#17365D]">
              2. Question Types &amp; Official Marking Scheme
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-[#D1D5DB] text-left text-xs sm:text-sm">
                <thead className="bg-[#F3F4F6] text-[#17365D]">
                  <tr>
                    <th className="border border-[#D1D5DB] px-3 py-2">Question Type</th>
                    <th className="border border-[#D1D5DB] px-3 py-2">Input Method</th>
                    <th className="border border-[#D1D5DB] px-3 py-2">Negative Marking</th>
                    <th className="border border-[#D1D5DB] px-3 py-2">Evaluation Rule</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-[#D1D5DB] px-3 py-2 font-semibold">MCQ (Multiple Choice)</td>
                    <td className="border border-[#D1D5DB] px-3 py-2">Radio Buttons (1 choice)</td>
                    <td className="border border-[#D1D5DB] px-3 py-2 text-[#E74C3C] font-semibold">
                      1M: −{roundTo(test.settings.mcq1Negative, 2)} (−1/3) | 2M: −{roundTo(test.settings.mcq2Negative, 2)} (−2/3)
                    </td>
                    <td className="border border-[#D1D5DB] px-3 py-2">Single correct option out of 4.</td>
                  </tr>
                  <tr>
                    <td className="border border-[#D1D5DB] px-3 py-2 font-semibold">MSQ (Multiple Select)</td>
                    <td className="border border-[#D1D5DB] px-3 py-2">Checkboxes (1 or more)</td>
                    <td className="border border-[#D1D5DB] px-3 py-2 text-[#28A745] font-semibold">
                      {test.settings.msqNegative === 0 ? "No Negative Marking" : `−${test.settings.msqNegative}`}
                    </td>
                    <td className="border border-[#D1D5DB] px-3 py-2">
                      {test.settings.msqPartialMarking
                        ? "Configured partial marking enabled."
                        : "All and only correct options required. No partial credit."}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-[#D1D5DB] px-3 py-2 font-semibold">NAT (Numerical Answer)</td>
                    <td className="border border-[#D1D5DB] px-3 py-2">Numerical Input Field</td>
                    <td className="border border-[#D1D5DB] px-3 py-2 text-[#28A745] font-semibold">
                      {test.settings.natNegative === 0 ? "No Negative Marking" : `−${test.settings.natNegative}`}
                    </td>
                    <td className="border border-[#D1D5DB] px-3 py-2">
                      Enter real number (decimals supported) per specified rounding/tolerance.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="mb-2 text-base font-bold text-[#17365D]">
              3. Question Palette Legend
            </h2>
            <div className="grid gap-3 rounded-[2px] border border-[#D1D5DB] bg-[#F9FAFB] p-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-[#BDBDBD] bg-[#D9D9D9] text-xs font-bold text-[#222222]">1</span>
                <span className="text-xs">You have <strong>not visited</strong> the question yet.</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] bg-[#E74C3C] text-xs font-bold text-white">2</span>
                <span className="text-xs">You have <strong>not answered</strong> the question.</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] bg-[#28A745] text-xs font-bold text-white">3</span>
                <span className="text-xs">You have <strong>answered</strong> the question.</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#8E44AD] text-xs font-bold text-white">4</span>
                <span className="text-xs">You have <strong>not answered</strong> but <strong>marked for review</strong>.</span>
              </div>
              <div className="flex items-center gap-3 sm:col-span-2">
                <span className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#5B2C83] text-xs font-bold text-white">
                  5
                  <span className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border border-white bg-[#28A745]" />
                </span>
                <span className="text-xs">
                  <strong>Answered &amp; Marked for Review</strong> — will be considered for evaluation.
                </span>
              </div>
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[2px] border border-[#D1D5DB] p-4">
              <div className="mb-1.5 flex items-center gap-2 font-bold text-[#17365D]">
                <Calculator className="h-4 w-4 text-[#1F4E79]" />
                4. Scientific Calculator
              </div>
              <p className="text-xs text-[#555555]">
                An integrated offline scientific calculator is available from the top examination toolbar throughout the test. It supports basic operations, trigonometry (DEG/RAD), logarithms, exponentials, powers, factorials, and memory registers without resetting when you switch questions.
              </p>
            </div>
            <div className="rounded-[2px] border border-[#D1D5DB] p-4">
              <div className="mb-1.5 flex items-center gap-2 font-bold text-[#17365D]">
                <AlertTriangle className="h-4 w-4 text-[#F39C12]" />
                5. Timer &amp; Auto-Submission
              </div>
              <p className="text-xs text-[#555555]">
                The 180-minute countdown timer begins immediately after clicking Start Examination and persists across accidental page refreshes. Alerts appear at 30, 15, 5, and 1 minute remaining. The paper is automatically submitted when the timer reaches 00:00:00.
              </p>
            </div>
          </section>

          <section className="rounded-[2px] border border-[#D93025] bg-[#FDEDEC] p-4">
            <h2 className="mb-1.5 flex items-center gap-2 text-sm font-bold text-[#991B1B]">
              <AlertTriangle className="h-4 w-4" />
              Strict Fullscreen Examination Mode (3-Warning Auto-Submit)
            </h2>
            <p className="text-xs leading-relaxed text-[#7F1D1D]">
              This examination runs in <strong>mandatory fullscreen mode</strong> to prevent distractions. Leaving fullscreen, switching browser tabs, minimizing the window, or opening another application triggers a warning. <strong>After 3 warnings, your examination paper will be automatically submitted immediately.</strong>
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-bold text-[#17365D]">
              6. Navigation &amp; Submission
            </h2>
            <ul className="list-disc space-y-1 pl-6 text-xs text-[#444444] sm:text-sm">
              <li>Click <strong>Save &amp; Next</strong> to save your response and move to the next question.</li>
              <li>Click <strong>Mark for Review &amp; Next</strong> to flag the question for later verification and advance.</li>
              <li>Click <strong>Clear Response</strong> to erase your current selection or numerical entry.</li>
              <li>Use the right-side Question Palette or <strong>Previous</strong> button to jump to any question at any time.</li>
              <li>All changes persist automatically. You will not be able to modify answers once submitted.</li>
            </ul>
          </section>

          {/* Consent Checkbox & Actions */}
          <div className="rounded-[2px] border-2 border-[#1F4E79] bg-[#EAF2F8] p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#17365D]"
              />
              <span className="text-sm font-semibold text-[#17365D]">
                I have read and understood all instructions.
              </span>
            </label>
            <p className="mt-1.5 pl-7 text-xs text-[#555555]">
              Candidate Mode: <strong>Guest Candidate</strong> (No login or personal information required).
            </p>
          </div>

          {error && (
            <div className="rounded-[2px] border border-[#E74C3C] bg-[#FEE2E2] px-4 py-2.5 text-xs font-semibold text-[#991B1B]">
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse items-center justify-between gap-3 border-t border-[#D1D5DB] pt-4 sm:flex-row">
            <Link
              href="/"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-[2px] border border-[#D1D5DB] bg-[#5D6D7E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#4b5a69] sm:w-auto"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <button
              type="button"
              disabled={!accepted || starting}
              onClick={handleStart}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-[2px] px-6 py-2.5 text-sm font-bold uppercase tracking-wide text-white transition-colors sm:w-auto ${
                accepted && !starting
                  ? "bg-[#28A745] hover:bg-[#218838]"
                  : "cursor-not-allowed bg-[#95A5A6]"
              }`}
            >
              {starting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Initializing Examination...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  Start Examination
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
