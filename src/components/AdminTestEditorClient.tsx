"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Save,
  ShieldAlert,
  Upload,
} from "lucide-react";
import { MathText } from "./MathText";
import type {
  AdminValidationReport,
  QuestionType,
  StoredMockTest,
  StoredQuestion,
} from "@/lib/types";

interface SubjectOption {
  id: string;
  name: string;
  code: string;
  isGA: boolean;
}

interface AdminQuestionRow {
  questionNumber: number;
  sectionName: "General Aptitude" | "Technical Section";
  question: StoredQuestion;
}

export function AdminTestEditorClient({ testId }: { testId: string }) {
  const [test, setTest] = useState<StoredMockTest | null>(null);
  const [questions, setQuestions] = useState<AdminQuestionRow[]>([]);
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [validation, setValidation] = useState<AdminValidationReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Settings form
  const [title, setTitle] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(180);
  const [mcq1Neg, setMcq1Neg] = useState(0.3333);
  const [mcq2Neg, setMcq2Neg] = useState(0.6667);
  const [msqPartial, setMsqPartial] = useState(false);

  // Single question form
  const [qNum, setQNum] = useState(1);
  const [sectionName, setSectionName] = useState<"General Aptitude" | "Technical Section">("General Aptitude");
  const [subjectId, setSubjectId] = useState("");
  const [topicName, setTopicName] = useState("");
  const [qType, setQType] = useState<QuestionType>("MCQ");
  const [marks, setMarks] = useState<1 | 2>(1);
  const [statement, setStatement] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctOpts, setCorrectOpts] = useState("A");
  const [natAnswer, setNatAnswer] = useState("");
  const [natMin, setNatMin] = useState("");
  const [natMax, setNatMax] = useState("");
  const [explanation, setExplanation] = useState("");
  const [uploadedUrl, setUploadedUrl] = useState("");

  // Bulk JSON upload
  const [bulkJson, setBulkJson] = useState("");

  async function loadDetail() {
    setLoading(true);
    const res = await fetch(`/api/admin/tests/${testId}`);
    if (!res.ok) {
      setLoading(false);
      return;
    }
    const data = await res.json();
    setTest(data.test);
    setQuestions(data.questions ?? []);
    setSubjects(data.subjects ?? []);
    setValidation(data.validation);
    setTitle(data.test.title);
    setDurationMinutes(data.test.durationMinutes);
    setMcq1Neg(Number(data.test.settings.mcq1Negative.toFixed(4)));
    setMcq2Neg(Number(data.test.settings.mcq2Negative.toFixed(4)));
    setMsqPartial(Boolean(data.test.settings.msqPartialMarking));
    if (data.subjects?.length && !subjectId) {
      setSubjectId(data.subjects[0].id);
    }
    setLoading(false);
  }

  useEffect(() => {
    void loadDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testId]);

  function loadQuestionIntoForm(row: AdminQuestionRow) {
    setQNum(row.questionNumber);
    setSectionName(row.sectionName);
    setSubjectId(row.question.subjectId);
    setTopicName(row.question.topicName);
    setQType(row.question.questionType);
    setMarks(row.question.marks === 2 ? 2 : 1);
    setStatement(row.question.statement);
    setOptA(row.question.options.find((o) => o.label === "A")?.content ?? "");
    setOptB(row.question.options.find((o) => o.label === "B")?.content ?? "");
    setOptC(row.question.options.find((o) => o.label === "C")?.content ?? "");
    setOptD(row.question.options.find((o) => o.label === "D")?.content ?? "");
    setCorrectOpts(row.question.correctOptions.join(","));
    setNatAnswer(row.question.natAnswer !== null && row.question.natAnswer !== undefined ? String(row.question.natAnswer) : "");
    setNatMin(row.question.natRangeMin !== null && row.question.natRangeMin !== undefined ? String(row.question.natRangeMin) : "");
    setNatMax(row.question.natRangeMax !== null && row.question.natRangeMax !== undefined ? String(row.question.natRangeMax) : "");
    setExplanation(row.question.explanation);
    setUploadedUrl(row.question.images[0]?.url ?? "");
  }

  async function saveSettings() {
    setFeedback(null);
    const res = await fetch(`/api/admin/tests/${testId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        durationMinutes: Number(durationMinutes),
        settings: {
          mcq1Negative: Number(mcq1Neg),
          mcq2Negative: Number(mcq2Neg),
          msqPartialMarking: msqPartial,
        },
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error || "Failed to save settings." });
      return;
    }
    setValidation(data.validation);
    setFeedback({ type: "ok", text: "Paper settings saved." });
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setUploadedUrl(data.url);
      setFeedback({ type: "ok", text: `Image uploaded (${data.storage}): ${data.url}` });
    } else {
      setFeedback({ type: "err", text: data.error || "Image upload failed." });
    }
  }

  async function saveSingleQuestion(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const subj = subjects.find((s) => s.id === subjectId) ?? subjects[0];
    if (!subj) return;

    const options =
      qType === "NAT"
        ? []
        : [
            { label: "A", content: optA, displayOrder: 1 },
            { label: "B", content: optB, displayOrder: 2 },
            { label: "C", content: optC, displayOrder: 3 },
            { label: "D", content: optD, displayOrder: 4 },
          ].filter((o) => o.content.trim());

    const payload = {
      questionNumber: Number(qNum),
      sectionName,
      subjectId: subj.id,
      subjectName: subj.name,
      subjectCode: subj.code,
      isGA: sectionName === "General Aptitude",
      topicName: topicName.trim() || "General",
      questionType: qType,
      marks,
      negativeMarks: qType === "MCQ" ? (marks === 1 ? Number(mcq1Neg) : Number(mcq2Neg)) : 0,
      statement,
      options,
      images: uploadedUrl
        ? [{ url: uploadedUrl, altText: `Question ${qNum} diagram`, caption: null }]
        : [],
      correctOptions:
        qType === "NAT"
          ? []
          : correctOpts
              .split(",")
              .map((s) => s.trim().toUpperCase())
              .filter(Boolean),
      natAnswer: qType === "NAT" && natAnswer.trim() ? Number(natAnswer) : null,
      natRangeMin: qType === "NAT" && natMin.trim() ? Number(natMin) : null,
      natRangeMax: qType === "NAT" && natMax.trim() ? Number(natMax) : null,
      natPrecision: 2,
      explanation,
      solutionSteps: [],
      difficulty: marks === 1 ? "MEDIUM" : "HARD",
    };

    const res = await fetch(`/api/admin/tests/${testId}/questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error || "Failed to save question." });
      return;
    }
    setFeedback({ type: "ok", text: `Saved Question #${qNum}.` });
    void loadDetail();
  }

  async function handleBulkUpload() {
    setFeedback(null);
    try {
      const parsed = JSON.parse(bulkJson);
      const body = Array.isArray(parsed) ? { questions: parsed } : parsed;
      const res = await fetch(`/api/admin/tests/${testId}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Bulk upload failed.");
      setFeedback({ type: "ok", text: `Uploaded ${data.savedCount} question(s).` });
      setBulkJson("");
      void loadDetail();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Invalid JSON payload.",
      });
    }
  }

  if (loading) {
    return <div className="py-12 text-center text-sm text-[#666666]">Loading paper editor...</div>;
  }

  if (!test) {
    return <div className="py-12 text-center text-sm text-[#E74C3C]">Mock test not found.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D1D5DB] pb-4">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F4E79] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Admin Dashboard
          </Link>
          <h1 className="mt-1 text-xl font-bold text-[#17365D]">{test.title}</h1>
          <div className="text-xs text-[#666666]">
            GATE {test.paperCode} • {test.code} • {test.isPublished ? "Published" : "Draft"}
          </div>
        </div>
        {validation && (
          <div
            className={`rounded-[2px] border px-3 py-2 text-xs font-bold ${
              validation.valid
                ? "border-[#28A745] bg-[#EAF9EE] text-[#28A745]"
                : "border-[#E74C3C] bg-[#FDEDEC] text-[#E74C3C]"
            }`}
          >
            {validation.valid ? (
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                Valid Full-Length ({validation.totalQuestions}Q / {validation.totalMarks}M)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4" />
                {validation.errors[0]}
              </span>
            )}
          </div>
        )}
      </div>

      {feedback && (
        <div
          className={`rounded-[2px] border px-4 py-2.5 text-xs font-semibold ${
            feedback.type === "ok"
              ? "border-[#28A745] bg-[#EAF9EE] text-[#1e7e34]"
              : "border-[#E74C3C] bg-[#FDEDEC] text-[#991B1B]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Paper Metadata & Marking Rules */}
      <section className="rounded-[3px] border border-[#D1D5DB] bg-white p-5">
        <h2 className="mb-3 text-sm font-bold uppercase text-[#17365D]">
          Paper Settings &amp; Marking Configuration
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-bold">Mock Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-[2px] border border-[#D1D5DB] px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Duration (min)</label>
            <input
              type="number"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full rounded-[2px] border border-[#D1D5DB] px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">MCQ 1M Neg.</label>
            <input
              type="number"
              step="0.01"
              value={mcq1Neg}
              onChange={(e) => setMcq1Neg(Number(e.target.value))}
              className="w-full rounded-[2px] border border-[#D1D5DB] px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">MCQ 2M Neg.</label>
            <input
              type="number"
              step="0.01"
              value={mcq2Neg}
              onChange={(e) => setMcq2Neg(Number(e.target.value))}
              className="w-full rounded-[2px] border border-[#D1D5DB] px-3 py-1.5 text-sm"
            />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={msqPartial}
              onChange={(e) => setMsqPartial(e.target.checked)}
              className="accent-[#17365D]"
            />
            Allow MSQ partial marking (leave unchecked for standard GATE rules)
          </label>
          <button
            type="button"
            onClick={() => void saveSettings()}
            className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#1F4E79] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#17365D]"
          >
            <Save className="h-3.5 w-3.5" /> Save Settings
          </button>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Question List */}
        <div className="rounded-[3px] border border-[#D1D5DB] bg-white lg:col-span-4">
          <div className="bg-[#17365D] px-4 py-2.5 text-xs font-bold uppercase text-white">
            Questions ({questions.length} / 65)
          </div>
          <div className="max-h-[580px] overflow-y-auto divide-y divide-[#E5E7EB] cbt-scroll">
            {questions.map((row) => (
              <button
                key={row.questionNumber}
                type="button"
                onClick={() => loadQuestionIntoForm(row)}
                className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-xs hover:bg-[#EAF2F8] ${
                  qNum === row.questionNumber ? "bg-[#EAF2F8]" : "bg-white"
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="font-bold text-[#17365D]">
                    Q{row.questionNumber} • {row.question.subjectCode} • {row.question.questionType} ({row.question.marks}M)
                  </div>
                  <div className="truncate text-[11px] text-[#666666]">
                    {row.question.statement}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Single Question Editor + Bulk JSON */}
        <div className="space-y-6 lg:col-span-8">
          <form
            onSubmit={saveSingleQuestion}
            className="rounded-[3px] border border-[#D1D5DB] bg-white p-5 space-y-3"
          >
            <h2 className="text-sm font-bold uppercase text-[#17365D]">
              Add / Edit Question #{qNum}
            </h2>
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <div>
                <label className="mb-1 block text-[11px] font-bold">Q#</label>
                <input
                  type="number"
                  min={1}
                  max={65}
                  value={qNum}
                  onChange={(e) => setQNum(Number(e.target.value))}
                  className="w-full rounded-[2px] border border-[#D1D5DB] px-2 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">Section</label>
                <select
                  value={sectionName}
                  onChange={(e) =>
                    setSectionName(e.target.value as "General Aptitude" | "Technical Section")
                  }
                  className="w-full rounded-[2px] border border-[#D1D5DB] px-2 py-1.5 text-xs"
                >
                  <option value="General Aptitude">General Aptitude</option>
                  <option value="Technical Section">Technical Section</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">Subject</label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full rounded-[2px] border border-[#D1D5DB] px-2 py-1.5 text-xs"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">Type</label>
                <select
                  value={qType}
                  onChange={(e) => setQType(e.target.value as QuestionType)}
                  className="w-full rounded-[2px] border border-[#D1D5DB] px-2 py-1.5 text-xs"
                >
                  <option value="MCQ">MCQ</option>
                  <option value="MSQ">MSQ</option>
                  <option value="NAT">NAT</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">Marks</label>
                <select
                  value={marks}
                  onChange={(e) => setMarks(Number(e.target.value) === 2 ? 2 : 1)}
                  className="w-full rounded-[2px] border border-[#D1D5DB] px-2 py-1.5 text-xs"
                >
                  <option value={1}>1 Mark</option>
                  <option value={2}>2 Marks</option>
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold">Topic Name</label>
                <input
                  type="text"
                  value={topicName}
                  onChange={(e) => setTopicName(e.target.value)}
                  placeholder="e.g. Eigenvalues, Op-Amps"
                  className="w-full rounded-[2px] border border-[#D1D5DB] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">Upload Diagram / Circuit Image</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={(e) => void handleImageUpload(e)}
                  className="w-full text-xs"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold">Question Statement (supports LaTeX `$...$`)</label>
              <textarea
                rows={3}
                required
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
                className="w-full rounded-[2px] border border-[#D1D5DB] px-3 py-2 text-xs font-mono"
              />
              {statement && (
                <div className="mt-1 rounded-[2px] border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-xs">
                  <span className="mr-2 font-bold text-[#17365D]">Preview:</span>
                  <MathText text={statement} />
                </div>
              )}
            </div>

            {qType !== "NAT" ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <input value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="rounded-[2px] border border-[#D1D5DB] px-2.5 py-1.5 text-xs" />
                <input value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="rounded-[2px] border border-[#D1D5DB] px-2.5 py-1.5 text-xs" />
                <input value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="rounded-[2px] border border-[#D1D5DB] px-2.5 py-1.5 text-xs" />
                <input value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className="rounded-[2px] border border-[#D1D5DB] px-2.5 py-1.5 text-xs" />
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold">
                    Correct Option(s) — comma-separated (e.g. `A` or `A,C`)
                  </label>
                  <input value={correctOpts} onChange={(e) => setCorrectOpts(e.target.value)} className="w-full rounded-[2px] border border-[#D1D5DB] px-2.5 py-1.5 text-xs font-mono" />
                </div>
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-3">
                <input value={natAnswer} onChange={(e) => setNatAnswer(e.target.value)} placeholder="Exact NAT answer" className="rounded-[2px] border border-[#D1D5DB] px-2.5 py-1.5 text-xs" />
                <input value={natMin} onChange={(e) => setNatMin(e.target.value)} placeholder="Range min (optional)" className="rounded-[2px] border border-[#D1D5DB] px-2.5 py-1.5 text-xs" />
                <input value={natMax} onChange={(e) => setNatMax(e.target.value)} placeholder="Range max (optional)" className="rounded-[2px] border border-[#D1D5DB] px-2.5 py-1.5 text-xs" />
              </div>
            )}

            <div>
              <label className="mb-1 block text-[11px] font-bold">Detailed Explanation</label>
              <textarea
                rows={2}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                className="w-full rounded-[2px] border border-[#D1D5DB] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#28A745] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#218838]"
              >
                <Save className="h-3.5 w-3.5" /> Save Question
              </button>
            </div>
          </form>

          <div className="rounded-[3px] border border-[#D1D5DB] bg-white p-5">
            <h2 className="mb-2 text-sm font-bold uppercase text-[#17365D]">
              Bulk Upload Questions (JSON Array)
            </h2>
            <textarea
              rows={4}
              value={bulkJson}
              onChange={(e) => setBulkJson(e.target.value)}
              placeholder='[{"questionNumber": 1, "sectionName": "General Aptitude", "subjectId": "...", ...}]'
              className="w-full rounded-[2px] border border-[#D1D5DB] px-3 py-2 font-mono text-xs"
            />
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={() => void handleBulkUpload()}
                className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#1F4E79] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#17365D]"
              >
                <Upload className="h-3.5 w-3.5" /> Upload JSON
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
