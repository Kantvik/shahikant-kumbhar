"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  FileCode2,
  GitBranch,
  ShieldAlert,
} from "lucide-react";
import type { CustomPaperInput } from "@/lib/custom-loader";

const MASTER_AI_PROMPT = `Generate ONE full-length GATE mock examination paper as a STRICT JSON ARRAY containing 1 paper object matching this exact schema (no markdown commentary, output ONLY valid JSON).

Paper Rules:
- Total: 65 questions, 100 marks, 180 minutes
- General Aptitude (GA): Q1-Q5 = 1 mark each, Q6-Q10 = 2 marks each (10 Qs, 15 marks)
- Technical Section: Q11-Q35 = 1 mark each, Q36-Q65 = 2 marks each (55 Qs, 85 marks)
- Question types: MCQ (single correct, 4 options A-D), MSQ (one or more correct, 4 options A-D), NAT (numerical answer with explicit rounding + natRangeMin/natRangeMax)
- Use LaTeX inside $...$ for math expressions.
- For EC subjectCode use ONLY: GA, EM, NT, SS, ED, AC, DC, CS, CM, EW
- For DA subjectCode use ONLY: GA, PS, LA, CO, PDSA, DBMS, ML, AI
- Difficulty: Difficult to Very Difficult (multi-concept, official GATE caliber). Include clean inline SVG markup in "svgMarkup" for circuit/graph/spatial questions where helpful.

JSON Schema:
[
  {
    "id": "custom-ec-mock-04",
    "paperCode": "EC",
    "title": "GATE 2027 ECE Advanced Mock Test 04",
    "code": "EC-2027-MOCK-04",
    "examYear": 2027,
    "description": "Custom difficult full-length GATE EC mock test.",
    "durationMinutes": 180,
    "questions": [
      {
        "questionNumber": 1,
        "sectionName": "General Aptitude",
        "subjectCode": "GA",
        "topicName": "Verbal Aptitude",
        "questionType": "MCQ",
        "marks": 1,
        "statement": "Question statement with optional $LaTeX$",
        "options": [
          { "label": "A", "content": "Option A" },
          { "label": "B", "content": "Option B" },
          { "label": "C", "content": "Option C" },
          { "label": "D", "content": "Option D" }
        ],
        "correctOptions": ["A"],
        "natAnswer": null,
        "natRangeMin": null,
        "natRangeMax": null,
        "natPrecision": 2,
        "explanation": "Detailed step-by-step explanation.",
        "solutionSteps": ["Step 1...", "Step 2..."],
        "svgMarkup": null
      }
    ]
  }
]`;

interface ValidationSummary {
  valid: boolean;
  paperCount: number;
  details: Array<{
    id: string;
    code: string;
    paperCode: string;
    totalQ: number;
    totalM: number;
    gaQ: number;
    gaM: number;
    techQ: number;
    techM: number;
    mcq: number;
    msq: number;
    nat: number;
    svgs: number;
    errors: string[];
  }>;
  parseError?: string;
}

export function ImportClient() {
  const [copied, setCopied] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const [summary, setSummary] = useState<ValidationSummary | null>(null);

  async function copyPrompt() {
    await navigator.clipboard.writeText(MASTER_AI_PROMPT);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  function validateJson() {
    try {
      const parsed = JSON.parse(jsonText);
      const list: CustomPaperInput[] = Array.isArray(parsed) ? parsed : [parsed];
      if (list.length === 0) {
        setSummary({
          valid: false,
          paperCount: 0,
          details: [],
          parseError: "JSON array is empty.",
        });
        return;
      }

      const details = list.map((p, idx) => {
        const errors: string[] = [];
        if (!p.id) errors.push(`Paper #${idx + 1} missing "id".`);
        if (p.paperCode !== "EC" && p.paperCode !== "DA") {
          errors.push(`Paper #${idx + 1} paperCode must be "EC" or "DA".`);
        }
        const qs = Array.isArray(p.questions) ? p.questions : [];
        let gaQ = 0;
        let gaM = 0;
        let techQ = 0;
        let techM = 0;
        let mcq = 0;
        let msq = 0;
        let nat = 0;
        let svgs = 0;

        for (const q of qs) {
          const isGA =
            q.sectionName === "General Aptitude" || q.subjectCode === "GA" || q.questionNumber <= 10;
          if (isGA) {
            gaQ += 1;
            gaM += q.marks || 0;
          } else {
            techQ += 1;
            techM += q.marks || 0;
          }
          if (q.questionType === "MCQ") mcq += 1;
          else if (q.questionType === "MSQ") msq += 1;
          else if (q.questionType === "NAT") nat += 1;
          if (q.svgMarkup) svgs += 1;

          if ((q.questionType === "MCQ" || q.questionType === "MSQ") && (!q.options || q.options.length < 2)) {
            errors.push(`Q${q.questionNumber} (${q.questionType}) missing options.`);
          }
          if (q.questionType === "MCQ" && (!q.correctOptions || q.correctOptions.length !== 1)) {
            errors.push(`Q${q.questionNumber} (MCQ) must have 1 correct option.`);
          }
          if (q.questionType === "NAT" && typeof q.natAnswer !== "number" && typeof q.natRangeMin !== "number") {
            errors.push(`Q${q.questionNumber} (NAT) missing natAnswer / natRangeMin.`);
          }
        }

        const totalQ = gaQ + techQ;
        const totalM = gaM + techM;
        if (totalQ !== 65) errors.push(`Expected 65 questions (found ${totalQ}).`);
        if (totalM !== 100) errors.push(`Expected 100 marks (found ${totalM}).`);
        if (gaQ !== 10 || gaM !== 15) errors.push(`GA must be 10 Qs / 15 Marks (found ${gaQ} / ${gaM}).`);
        if (techQ !== 55 || techM !== 85) errors.push(`Tech must be 55 Qs / 85 Marks (found ${techQ} / ${techM}).`);

        return {
          id: p.id || `paper-${idx + 1}`,
          code: p.code || "N/A",
          paperCode: p.paperCode || "?",
          totalQ,
          totalM,
          gaQ,
          gaM,
          techQ,
          techM,
          mcq,
          msq,
          nat,
          svgs,
          errors,
        };
      });

      setSummary({
        valid: details.every((d) => d.errors.length === 0),
        paperCount: list.length,
        details,
      });
    } catch (err) {
      setSummary({
        valid: false,
        paperCount: 0,
        details: [],
        parseError: err instanceof Error ? err.message : "Invalid JSON.",
      });
    }
  }

  function downloadFile() {
    let normalized = jsonText.trim();
    try {
      const parsed = JSON.parse(normalized);
      normalized = JSON.stringify(Array.isArray(parsed) ? parsed : [parsed], null, 2);
    } catch {
      return;
    }
    const blob = new Blob([normalized], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "custom-papers.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#D1D5DB] pb-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1F4E79]">
          <GitBranch className="h-4 w-4" />
          Zero-Token GitHub Paper Drop-In Workflow
        </div>
        <h1 className="mt-1 text-2xl font-bold text-[#17365D]">
          Import Mock Papers from Any AI (via GitHub)
        </h1>
        <p className="mt-1 text-sm text-[#666666]">
          Generate a full-length GATE DA or EC paper using <strong>any AI</strong> (ChatGPT, Claude, Gemini, etc.), validate it below, and replace <code className="rounded bg-[#EAF2F8] px-1.5 py-0.5 text-[#17365D]">src/data/custom-papers.json</code> in your GitHub repo. Vercel will automatically rebuild and publish it on this website.
        </p>
      </div>

      {/* Step 1: Copy Master Prompt */}
      <section className="rounded-[3px] border border-[#D1D5DB] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold uppercase text-[#17365D]">
              Step 1 — Copy This Prompt Into Any AI
            </h2>
            <p className="text-xs text-[#666666]">
              Paste it into ChatGPT, Claude, or Gemini (you can also attach a PDF) to get a ready-to-import JSON array.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void copyPrompt()}
            className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#1F4E79] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#17365D]"
          >
            {copied ? (
              <>
                <ClipboardCheck className="h-4 w-4" /> Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" /> Copy AI Prompt
              </>
            )}
          </button>
        </div>
        <pre className="mt-3 max-h-56 overflow-auto rounded-[2px] border border-[#D1D5DB] bg-[#F9FAFB] p-3 text-[11px] leading-relaxed text-[#222222] cbt-scroll">
          {MASTER_AI_PROMPT}
        </pre>
      </section>

      {/* Step 2: Paste & Validate JSON */}
      <section className="rounded-[3px] border border-[#D1D5DB] bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold uppercase text-[#17365D]">
          Step 2 — Paste &amp; Validate the JSON Output
        </h2>
        <p className="mt-0.5 text-xs text-[#666666]">
          This checks exact official GATE structure (65 Qs, 100 Marks, GA 10/15, Tech 55/85), MCQ/MSQ/NAT keys, and SVG diagrams before you push to GitHub.
        </p>
        <textarea
          rows={10}
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          placeholder='Paste the JSON array [ { "id": "custom-ec-mock-04", ... } ] here...'
          className="mt-3 w-full rounded-[2px] border border-[#D1D5DB] px-3 py-2 font-mono text-xs focus:border-[#1F4E79] focus:outline-none"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={validateJson}
            className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#28A745] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#218838]"
          >
            <FileCode2 className="h-4 w-4" /> Validate Paper JSON
          </button>
          <button
            type="button"
            disabled={!summary?.valid}
            onClick={downloadFile}
            className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#17365D] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#1F4E79] disabled:opacity-40"
          >
            <Download className="h-4 w-4" /> Download custom-papers.json
          </button>
        </div>

        {summary && (
          <div className="mt-4 space-y-3">
            {summary.parseError ? (
              <div className="rounded-[2px] border border-[#E74C3C] bg-[#FDEDEC] p-3 text-xs font-semibold text-[#991B1B]">
                JSON Parse Error: {summary.parseError}
              </div>
            ) : (
              summary.details.map((d) => (
                <div
                  key={d.id}
                  className={`rounded-[2px] border p-4 text-xs ${
                    d.errors.length === 0
                      ? "border-[#28A745] bg-[#EAF9EE] text-[#14532d]"
                      : "border-[#E74C3C] bg-[#FDEDEC] text-[#7f1d1d]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                    <span className="inline-flex items-center gap-1.5">
                      {d.errors.length === 0 ? (
                        <CheckCircle2 className="h-4 w-4 text-[#28A745]" />
                      ) : (
                        <ShieldAlert className="h-4 w-4 text-[#E74C3C]" />
                      )}
                      {d.code} (GATE {d.paperCode})
                    </span>
                    <span>
                      {d.totalQ} Qs / {d.totalM}M • GA {d.gaQ}/{d.gaM}M • Tech {d.techQ}/{d.techM}M
                    </span>
                  </div>
                  <div className="mt-1 opacity-90">
                    MCQ: {d.mcq} | MSQ: {d.msq} | NAT: {d.nat} | Diagrams: {d.svgs}
                  </div>
                  {d.errors.length > 0 && (
                    <ul className="mt-2 list-disc space-y-0.5 pl-5 font-semibold">
                      {d.errors.map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </section>

      {/* Step 3: Push Instructions */}
      <section className="rounded-[3px] border border-[#1F4E79]/40 bg-[#EAF2F8] p-5">
        <h2 className="text-sm font-bold uppercase text-[#17365D]">
          Step 3 — Push to GitHub (Auto-Updates Vercel Live)
        </h2>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-xs text-[#222222] sm:text-sm">
          <li>
            Replace <code>src/data/custom-papers.json</code> in your GitHub repo (<strong>Kantvik/shahikant-kumbhar</strong>) with the downloaded JSON file.
          </li>
          <li>
            Commit and push to the <code>main</code> branch — Vercel rebuilds automatically in ~45 seconds.
          </li>
          <li>
            Open your live site and your new full-length mock test will appear right under GATE EC or GATE DA.
          </li>
        </ol>
        <div className="mt-4">
          <Link
            href="/"
            className="inline-block rounded-[2px] bg-[#1F4E79] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#17365D]"
          >
            Back to Mock Tests
          </Link>
        </div>
      </section>
    </div>
  );
}
