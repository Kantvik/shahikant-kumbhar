"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileDown,
  FileText,
  Printer,
  XCircle,
} from "lucide-react";
import { MathText } from "./MathText";
import { getHistoryEntry } from "@/lib/indexeddb";
import { generatePdfReport, type PdfReportType } from "@/lib/pdf-report";
import { formatDateTime, formatDurationLabel, roundTo } from "@/lib/utils";
import type { EvaluatedQuestionItem, TestResultDTO } from "@/lib/types";

interface ResultClientProps {
  attemptId: string;
  initialResult: TestResultDTO | null;
}

export function ResultClient({ attemptId, initialResult }: ResultClientProps) {
  const [result, setResult] = useState<TestResultDTO | null>(initialResult);
  const [loading, setLoading] = useState(!initialResult);
  const [filter, setFilter] = useState<"ALL" | "CORRECT" | "INCORRECT" | "UNATTEMPTED">("ALL");
  const [reviewIdx, setReviewIdx] = useState(0);
  const [downloading, setDownloading] = useState<PdfReportType | null>(null);

  // Fallback to IndexedDB snapshot if server was restarted
  useEffect(() => {
    if (result) return;
    let active = true;
    void getHistoryEntry(attemptId).then((entry) => {
      if (!active) return;
      if (entry?.result) setResult(entry.result);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [attemptId, result]);

  const filteredQuestions = useMemo(() => {
    if (!result) return [];
    if (filter === "ALL") return result.questionBreakdown;
    return result.questionBreakdown.filter((q) => q.status === filter);
  }, [result, filter]);

  useEffect(() => {
    setReviewIdx(0);
  }, [filter]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[#666666]">
        Loading examination result report...
      </div>
    );
  }

  if (!result) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-[3px] border border-[#D1D5DB] bg-white p-8">
          <h1 className="text-xl font-bold text-[#17365D]">Result Not Found</h1>
          <p className="mt-2 text-sm text-[#666666]">
            This examination result could not be found on the server or in your browser&apos;s local history.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/history"
              className="rounded-[2px] border border-[#D1D5DB] bg-[#F3F4F6] px-4 py-2 text-xs font-bold uppercase text-[#17365D]"
            >
              Local History
            </Link>
            <Link
              href="/"
              className="rounded-[2px] bg-[#1F4E79] px-4 py-2 text-xs font-bold uppercase text-white"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pieData = [
    { name: "Correct", value: result.correctCount, color: "#28A745" },
    { name: "Incorrect", value: result.incorrectCount, color: "#E74C3C" },
    { name: "Unattempted", value: result.unattemptedCount, color: "#95A5A6" },
  ];

  const subjectChartData = result.subjectBreakdown.map((s) => ({
    code: s.subjectCode,
    name: s.subjectName,
    Available: roundTo(s.marksAvailable, 2),
    Obtained: Math.max(0, roundTo(s.marksObtained, 2)),
    Accuracy: s.accuracy,
    Minutes: roundTo(s.timeSpentSec / 60, 1),
  }));

  const currentReview: EvaluatedQuestionItem | undefined = filteredQuestions[reviewIdx];

  function triggerDownload(type: PdfReportType) {
    if (!result) return;
    setDownloading(type);
    window.setTimeout(() => {
      try {
        generatePdfReport(result, type);
      } finally {
        setDownloading(null);
      }
    }, 60);
  }

  function formatCorrect(q: EvaluatedQuestionItem): string {
    if (q.questionType === "NAT") {
      if (
        q.natRangeMin !== null &&
        q.natRangeMin !== undefined &&
        q.natRangeMax !== null &&
        q.natRangeMax !== undefined &&
        q.natRangeMin !== q.natRangeMax
      ) {
        return `${q.natRangeMin} to ${q.natRangeMax}`;
      }
      return String(q.natAnswer ?? "-");
    }
    return q.correctOptions.join(", ");
  }

  function formatStudent(q: EvaluatedQuestionItem): string {
    if (q.status === "UNATTEMPTED") return "Unattempted";
    if (q.questionType === "NAT") return q.studentNatResponse || "Unattempted";
    return q.studentOptions.join(", ") || "Unattempted";
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Large Top Scorecard */}
      <section className="overflow-hidden rounded-[3px] border border-[#17365D] bg-white shadow-sm print-avoid-break">
        <div className="bg-[#17365D] px-6 py-4 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#CFE2F3]">
                GATE {result.paperCode} • Examination Result &amp; Performance Report
              </div>
              <h1 className="mt-1 text-xl font-bold sm:text-2xl">{result.testTitle}</h1>
              <div className="mt-1 text-xs text-[#DBEAFE]">
                Attempt ID: {result.attemptId} • Submitted: {formatDateTime(result.submittedAt)}{" "}
                {result.status === "AUTO_SUBMITTED" ? "(Auto-Submitted)" : ""}
              </div>
            </div>
            <Link
              href="/"
              className="rounded-[2px] border border-white/30 bg-[#1F4E79] px-3 py-1.5 text-xs font-bold uppercase text-white hover:bg-white/10 no-print"
            >
              Take Another Full Test
            </Link>
          </div>
        </div>

        <div className="grid gap-4 p-6 lg:grid-cols-12">
          <div className="flex flex-col justify-center rounded-[2px] border-2 border-[#1F4E79] bg-[#EAF2F8] p-5 lg:col-span-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#1F4E79]">
              Total Score Obtained
            </div>
            <div className="mt-1 text-4xl font-extrabold text-[#17365D]">
              {roundTo(result.marksObtained, 2)}{" "}
              <span className="text-xl font-semibold text-[#666666]">/ {result.totalMarks}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-3 text-xs font-semibold">
              <span className="text-[#17365D]">Percentage: {result.percentage}%</span>
              <span className="text-[#E74C3C]">Negative: −{result.negativeMarks}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-8">
            <div className="rounded-[2px] border border-[#28A745] bg-[#EAF9EE] p-3.5 text-center">
              <div className="text-2xl font-bold text-[#28A745]">{result.correctCount}</div>
              <div className="text-xs font-semibold text-[#1e7e34]">Correct</div>
            </div>
            <div className="rounded-[2px] border border-[#E74C3C] bg-[#FDEDEC] p-3.5 text-center">
              <div className="text-2xl font-bold text-[#E74C3C]">{result.incorrectCount}</div>
              <div className="text-xs font-semibold text-[#991B1B]">Incorrect</div>
            </div>
            <div className="rounded-[2px] border border-[#95A5A6] bg-[#F3F4F6] p-3.5 text-center">
              <div className="text-2xl font-bold text-[#555555]">{result.unattemptedCount}</div>
              <div className="text-xs font-semibold text-[#555555]">Unattempted</div>
            </div>
            <div className="rounded-[2px] border border-[#1F4E79] bg-white p-3.5 text-center">
              <div className="text-2xl font-bold text-[#17365D]">{result.accuracy}%</div>
              <div className="text-xs font-semibold text-[#666666]">Accuracy</div>
            </div>

            <div className="rounded-[2px] border border-[#D1D5DB] bg-white p-3 text-center">
              <div className="text-base font-bold text-[#17365D]">{result.attemptPercentage}%</div>
              <div className="text-[11px] text-[#666666]">Attempt Rate</div>
            </div>
            <div className="rounded-[2px] border border-[#D1D5DB] bg-white p-3 text-center">
              <div className="text-base font-bold text-[#17365D]">
                {result.gaMarksObtained} / {result.gaMaxMarks}
              </div>
              <div className="text-[11px] text-[#666666]">General Aptitude</div>
            </div>
            <div className="rounded-[2px] border border-[#D1D5DB] bg-white p-3 text-center">
              <div className="text-base font-bold text-[#17365D]">
                {result.techMarksObtained} / {result.techMaxMarks}
              </div>
              <div className="text-[11px] text-[#666666]">Technical Section</div>
            </div>
            <div className="rounded-[2px] border border-[#D1D5DB] bg-white p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-base font-bold text-[#17365D]">
                <Clock className="h-4 w-4 text-[#1F4E79]" />
                {formatDurationLabel(result.timeConsumedSec)}
              </div>
              <div className="text-[11px] text-[#666666]">
                of {result.durationMinutes} min
              </div>
            </div>
          </div>
        </div>

        {/* Mandatory Prominent PDF Download Strip */}
        <div className="border-t border-[#D1D5DB] bg-[#F3F4F6] px-6 py-4 no-print">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <button
              type="button"
              onClick={() => triggerDownload("COMPLETE")}
              disabled={downloading !== null}
              className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-[#17365D] px-6 py-3 text-sm font-bold uppercase tracking-wide text-white shadow hover:bg-[#1F4E79] disabled:opacity-60"
            >
              <FileDown className="h-5 w-5" />
              {downloading === "COMPLETE"
                ? "Generating Complete PDF..."
                : "DOWNLOAD COMPLETE EXAMINATION REPORT (PDF)"}
            </button>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => triggerDownload("QUESTION_PAPER")}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#D1D5DB] bg-white px-3 py-2 text-xs font-bold text-[#17365D] hover:bg-[#EAF2F8]"
              >
                <FileText className="h-3.5 w-3.5" />
                Question Paper PDF
              </button>
              <button
                type="button"
                onClick={() => triggerDownload("ANSWER_KEY")}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#D1D5DB] bg-white px-3 py-2 text-xs font-bold text-[#17365D] hover:bg-[#EAF2F8]"
              >
                <Download className="h-3.5 w-3.5" />
                Answer Key PDF
              </button>
              <button
                type="button"
                onClick={() => triggerDownload("SOLUTIONS")}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#D1D5DB] bg-white px-3 py-2 text-xs font-bold text-[#17365D] hover:bg-[#EAF2F8]"
              >
                <Download className="h-3.5 w-3.5" />
                Detailed Solutions PDF
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#D1D5DB] bg-[#5D6D7E] px-3 py-2 text-xs font-bold text-white hover:bg-[#4b5a69]"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Report
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid gap-6 lg:grid-cols-3 print-avoid-break">
        <div className="rounded-[3px] border border-[#D1D5DB] bg-white p-5">
          <h2 className="mb-3 text-sm font-bold text-[#17365D]">
            Overall Question Outcome
          </h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[3px] border border-[#D1D5DB] bg-white p-5 lg:col-span-2">
          <h2 className="mb-3 text-sm font-bold text-[#17365D]">
            Subject-Wise Marks: Available vs Obtained
          </h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="code" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Available" fill="#D1D5DB" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Obtained" fill="#1F4E79" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Subject-Wise Performance Table */}
      <section className="overflow-hidden rounded-[3px] border border-[#D1D5DB] bg-white print-avoid-break">
        <div className="bg-[#17365D] px-5 py-3 text-sm font-bold text-white">
          Subject-Wise Performance Analysis (Result Analytics Only)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead className="bg-[#EAF2F8] text-[#17365D]">
              <tr>
                <th className="border-b border-[#D1D5DB] px-4 py-2.5">Subject</th>
                <th className="border-b border-[#D1D5DB] px-3 py-2.5 text-center">Total Qs</th>
                <th className="border-b border-[#D1D5DB] px-3 py-2.5 text-center">Attempted</th>
                <th className="border-b border-[#D1D5DB] px-3 py-2.5 text-center text-[#28A745]">Correct</th>
                <th className="border-b border-[#D1D5DB] px-3 py-2.5 text-center text-[#E74C3C]">Incorrect</th>
                <th className="border-b border-[#D1D5DB] px-3 py-2.5 text-center text-[#666666]">Unattempted</th>
                <th className="border-b border-[#D1D5DB] px-3 py-2.5 text-right">Marks Obtained</th>
                <th className="border-b border-[#D1D5DB] px-3 py-2.5 text-right">Accuracy</th>
              </tr>
            </thead>
            <tbody>
              {result.subjectBreakdown.map((s) => (
                <tr key={s.subjectId} className="border-b border-[#E5E7EB] hover:bg-[#F9FAFB]">
                  <td className="px-4 py-2.5 font-semibold text-[#222222]">{s.subjectName}</td>
                  <td className="px-3 py-2.5 text-center">{s.totalQuestions}</td>
                  <td className="px-3 py-2.5 text-center">{s.attempted}</td>
                  <td className="px-3 py-2.5 text-center font-bold text-[#28A745]">{s.correct}</td>
                  <td className="px-3 py-2.5 text-center font-bold text-[#E74C3C]">{s.incorrect}</td>
                  <td className="px-3 py-2.5 text-center text-[#666666]">{s.unattempted}</td>
                  <td className="px-3 py-2.5 text-right font-semibold text-[#17365D]">
                    {roundTo(s.marksObtained, 2)} / {s.marksAvailable}
                  </td>
                  <td className="px-3 py-2.5 text-right font-bold">{s.accuracy}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Time Management Summary */}
      <section className="grid gap-4 rounded-[3px] border border-[#D1D5DB] bg-white p-5 sm:grid-cols-2 lg:grid-cols-4 print-avoid-break">
        <div>
          <div className="text-[11px] font-bold uppercase text-[#666666]">Average Time / Question</div>
          <div className="mt-1 text-lg font-bold text-[#17365D]">
            {formatDurationLabel(result.timeAnalysis.averageTimePerQuestionSec)}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-bold uppercase text-[#666666]">Avg Time / Attempted Q</div>
          <div className="mt-1 text-lg font-bold text-[#17365D]">
            {formatDurationLabel(result.timeAnalysis.averageTimeAttemptedSec)}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-bold uppercase text-[#666666]">Fastest Visited Question</div>
          <div className="mt-1 text-sm font-bold text-[#28A745]">
            {result.timeAnalysis.fastestQuestion
              ? `Q${result.timeAnalysis.fastestQuestion.questionNumber} (${formatDurationLabel(result.timeAnalysis.fastestQuestion.timeSpentSec)})`
              : "N/A"}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-bold uppercase text-[#666666]">Slowest Question</div>
          <div className="mt-1 text-sm font-bold text-[#E74C3C]">
            {result.timeAnalysis.slowestQuestion
              ? `Q${result.timeAnalysis.slowestQuestion.questionNumber} (${formatDurationLabel(result.timeAnalysis.slowestQuestion.timeSpentSec)})`
              : "N/A"}
          </div>
        </div>
      </section>

      {/* Complete Question-Wise Review (All 65 Questions) */}
      <section className="overflow-hidden rounded-[3px] border border-[#D1D5DB] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#17365D] px-5 py-3 text-white">
          <h2 className="text-sm font-bold">
            Complete Question-by-Question Review &amp; Solutions ({filteredQuestions.length})
          </h2>
          <div className="flex flex-wrap gap-1.5 no-print">
            {(["ALL", "CORRECT", "INCORRECT", "UNATTEMPTED"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-[2px] px-2.5 py-1 text-[11px] font-bold uppercase ${
                  filter === tab
                    ? "bg-white text-[#17365D]"
                    : "bg-[#1F4E79] text-white hover:bg-white/20"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Question Jump Strip */}
        <div className="flex flex-wrap gap-1 border-b border-[#D1D5DB] bg-[#F3F4F6] p-3 no-print">
          {filteredQuestions.map((q, idx) => {
            const bg =
              q.status === "CORRECT"
                ? "bg-[#28A745] text-white"
                : q.status === "INCORRECT"
                  ? "bg-[#E74C3C] text-white"
                  : "bg-[#95A5A6] text-white";
            return (
              <button
                key={q.questionId}
                type="button"
                onClick={() => setReviewIdx(idx)}
                className={`h-7 min-w-[30px] rounded-[2px] px-1.5 text-[11px] font-bold ${bg} ${
                  idx === reviewIdx ? "ring-2 ring-[#17365D] ring-offset-1" : ""
                }`}
              >
                {q.questionNumber}
              </button>
            );
          })}
        </div>

        {currentReview ? (
          <div className="p-5 sm:p-6">
            <div
              className={`rounded-[2px] border-l-4 p-4 ${
                currentReview.status === "CORRECT"
                  ? "border-[#28A745] bg-[#EAF9EE]"
                  : currentReview.status === "INCORRECT"
                    ? "border-[#E74C3C] bg-[#FDEDEC]"
                    : "border-[#95A5A6] bg-[#F3F4F6]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[#17365D]">
                    Question {currentReview.questionNumber}
                  </span>
                  <span className="rounded bg-[#17365D] px-2 py-0.5 text-[11px] font-bold text-white">
                    {currentReview.questionType}
                  </span>
                  <span className="text-[#444444]">
                    {currentReview.subjectName} • {currentReview.topicName}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-bold">
                  {currentReview.status === "CORRECT" ? (
                    <span className="inline-flex items-center gap-1 text-[#28A745]">
                      <CheckCircle2 className="h-4 w-4" /> CORRECT
                    </span>
                  ) : currentReview.status === "INCORRECT" ? (
                    <span className="inline-flex items-center gap-1 text-[#E74C3C]">
                      <XCircle className="h-4 w-4" /> INCORRECT
                    </span>
                  ) : (
                    <span className="text-[#666666]">UNATTEMPTED</span>
                  )}
                  <span className="text-[#17365D]">
                    ({currentReview.marksAwarded >= 0 ? "+" : ""}
                    {roundTo(currentReview.marksAwarded, 2)} / {currentReview.marksAvailable}M)
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 text-[15px] leading-relaxed text-[#222222]">
              <MathText text={currentReview.statement} />
            </div>

            {currentReview.images.length > 0 && (
              <div className="my-4 space-y-3">
                {currentReview.images.map((img) => (
                  <figure
                    key={img.id}
                    className="inline-block max-w-full rounded-[2px] border border-[#D1D5DB] bg-white p-3"
                  >
                    {img.svgMarkup ? (
                      <div dangerouslySetInnerHTML={{ __html: img.svgMarkup }} />
                    ) : img.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img.url} alt={img.altText} className="max-h-72 w-auto object-contain" />
                    ) : null}
                    {img.caption && (
                      <figcaption className="mt-1.5 text-center text-xs text-[#666666]">
                        {img.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}

            {currentReview.options.length > 0 && (
              <div className="mt-4 space-y-2">
                {currentReview.options.map((opt) => {
                  const isCorrectOpt = currentReview.correctOptions.includes(opt.label);
                  const isChosen = currentReview.studentOptions.includes(opt.label);
                  let cls = "border-[#D1D5DB] bg-white";
                  if (isCorrectOpt) cls = "border-[#28A745] bg-[#EAF9EE]";
                  else if (isChosen && !isCorrectOpt) cls = "border-[#E74C3C] bg-[#FDEDEC]";
                  return (
                    <div key={opt.id} className={`flex items-start gap-2 rounded-[2px] border px-3 py-2 text-sm ${cls}`}>
                      <span className="font-bold text-[#17365D]">({opt.label})</span>
                      <span className="flex-1"><MathText text={opt.content} /></span>
                      {isCorrectOpt && <span className="text-[11px] font-bold text-[#28A745]">Correct</span>}
                      {isChosen && !isCorrectOpt && <span className="text-[11px] font-bold text-[#E74C3C]">Your Choice</span>}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-4 grid gap-3 rounded-[2px] border border-[#D1D5DB] bg-[#F9FAFB] p-4 text-xs sm:grid-cols-4">
              <div>
                <div className="text-[#666666]">Your Answer</div>
                <div className="mt-0.5 font-bold text-[#222222]">{formatStudent(currentReview)}</div>
              </div>
              <div>
                <div className="text-[#666666]">Correct Answer</div>
                <div className="mt-0.5 font-bold text-[#28A745]">{formatCorrect(currentReview)}</div>
              </div>
              <div>
                <div className="text-[#666666]">Negative Marks</div>
                <div className="mt-0.5 font-bold text-[#E74C3C]">−{currentReview.negativeDeducted}</div>
              </div>
              <div>
                <div className="text-[#666666]">Time Spent</div>
                <div className="mt-0.5 font-bold text-[#17365D]">{formatDurationLabel(currentReview.timeSpentSec)}</div>
              </div>
            </div>

            <div className="mt-4 rounded-[2px] border border-[#1F4E79]/30 bg-[#EAF2F8] p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-[#17365D]">
                Detailed Explanation &amp; Step-by-Step Solution
              </div>
              <p className="mt-2 text-sm text-[#222222]">
                <MathText text={currentReview.explanation} />
              </p>
              {currentReview.solutionSteps.length > 0 && (
                <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-[#222222]">
                  {currentReview.solutionSteps.map((st, idx) => (
                    <li key={idx}>
                      <MathText text={st} />
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#D1D5DB] pt-4 no-print">
              <button
                type="button"
                disabled={reviewIdx <= 0}
                onClick={() => setReviewIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-[2px] bg-[#5D6D7E] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" /> Previous Question
              </button>
              <span className="text-xs font-semibold text-[#666666]">
                Showing {reviewIdx + 1} of {filteredQuestions.length}
              </span>
              <button
                type="button"
                disabled={reviewIdx >= filteredQuestions.length - 1}
                onClick={() => setReviewIdx((i) => Math.min(filteredQuestions.length - 1, i + 1))}
                className="inline-flex items-center gap-1 rounded-[2px] bg-[#1F4E79] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                Next Question <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-[#666666]">
            No questions match this filter.
          </div>
        )}
      </section>
    </div>
  );
}
