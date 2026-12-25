"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Download, ExternalLink, Trash2 } from "lucide-react";
import { clearAllHistory, deleteHistoryEntry, getAllHistoryEntries } from "@/lib/indexeddb";
import { generatePdfReport } from "@/lib/pdf-report";
import { formatDateTime, formatDurationLabel, roundTo } from "@/lib/utils";
import type { LocalHistoryEntry } from "@/lib/types";

export function HistoryClient() {
  const [entries, setEntries] = useState<LocalHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const items = await getAllHistoryEntries();
    setEntries(items);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleDelete(attemptId: string) {
    await deleteHistoryEntry(attemptId);
    setEntries((prev) => prev.filter((e) => e.attemptId !== attemptId));
  }

  async function handleClearAll() {
    if (!window.confirm("Clear all locally saved examination attempts and reports?")) return;
    await clearAllHistory();
    setEntries([]);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D1D5DB] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#17365D]">
            Local Examination History
          </h1>
          <p className="text-sm text-[#666666]">
            Stored privately in your browser using IndexedDB — no student login required.
          </p>
        </div>
        {entries.length > 0 && (
          <button
            type="button"
            onClick={() => void handleClearAll()}
            className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#D93025] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#b7261d]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear History
          </button>
        )}
      </div>

      <div className="flex items-start gap-2.5 rounded-[2px] border border-[#F59E0B] bg-[#FEF3C7] p-3.5 text-xs text-[#92400E]">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong>Notice:</strong> Your examination attempts and downloadable reports are stored locally in this browser&apos;s IndexedDB. They may be lost if you clear browser data, cookies/site storage, or switch devices. Always download your Complete PDF Report after finishing a mock test.
        </span>
      </div>

      {loading ? (
        <div className="rounded-[3px] border border-[#D1D5DB] bg-white p-8 text-center text-sm text-[#666666]">
          Loading local history...
        </div>
      ) : entries.length === 0 ? (
        <div className="rounded-[3px] border border-[#D1D5DB] bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#17365D]">
            No completed full-length examinations saved yet.
          </p>
          <p className="mt-1 text-xs text-[#666666]">
            Complete a GATE DA or GATE EC full-length mock test to view your scorecard and re-download PDF reports here.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-[2px] bg-[#1F4E79] px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-[#17365D]"
          >
            Start a Mock Examination
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[3px] border border-[#D1D5DB] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead className="bg-[#17365D] text-white">
                <tr>
                  <th className="px-4 py-3">Paper / Examination</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3 text-center">Score</th>
                  <th className="px-3 py-3 text-center">Accuracy</th>
                  <th className="px-3 py-3 text-center">Duration</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.attemptId} className="border-b border-[#E5E7EB] hover:bg-[#F9FAFB]">
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#17365D]">{entry.testTitle}</div>
                      <div className="text-[11px] text-[#666666]">
                        GATE {entry.paperCode} • {entry.testCode} • ID: {entry.attemptId}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-xs text-[#444444]">
                      {formatDateTime(entry.submittedAt)}
                    </td>
                    <td className="px-3 py-3 text-center font-bold text-[#17365D]">
                      {roundTo(entry.marksObtained, 2)} / {entry.totalMarks}
                    </td>
                    <td className="px-3 py-3 text-center font-semibold text-[#28A745]">
                      {entry.accuracy}%
                    </td>
                    <td className="px-3 py-3 text-center text-xs">
                      {formatDurationLabel(entry.timeConsumedSec)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <Link
                          href={`/exam/${entry.testId}/result/${entry.attemptId}`}
                          className="inline-flex items-center gap-1 rounded-[2px] border border-[#D1D5DB] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#17365D] hover:bg-[#EAF2F8]"
                        >
                          <ExternalLink className="h-3 w-3" />
                          View
                        </Link>
                        <button
                          type="button"
                          onClick={() => generatePdfReport(entry.result, "COMPLETE")}
                          className="inline-flex items-center gap-1 rounded-[2px] bg-[#1F4E79] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#17365D]"
                        >
                          <Download className="h-3 w-3" />
                          PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(entry.attemptId)}
                          className="inline-flex items-center gap-1 rounded-[2px] border border-[#E74C3C]/40 bg-[#FDEDEC] px-2 py-1.5 text-[11px] font-bold text-[#E74C3C] hover:bg-[#E74C3C] hover:text-white"
                          title="Delete Report"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
