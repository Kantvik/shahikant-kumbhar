"use client";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDateTime, formatDurationLabel, roundTo } from "./utils";
import type { EvaluatedQuestionItem, TestResultDTO } from "./types";

export type PdfReportType = "COMPLETE" | "QUESTION_PAPER" | "ANSWER_KEY" | "SOLUTIONS";

const NAVY: [number, number, number] = [23, 54, 93];
const BLUE: [number, number, number] = [31, 78, 121];
const LIGHT_BLUE: [number, number, number] = [234, 242, 248];
const GREEN: [number, number, number] = [40, 167, 69];
const RED: [number, number, number] = [231, 76, 60];
const GREY: [number, number, number] = [149, 165, 166];
const TEXT_DARK: [number, number, number] = [34, 34, 34];
const TEXT_MUTED: [number, number, number] = [102, 102, 102];

/** Convert common LaTeX expressions into clean, readable plain text for A4 PDF output */
function cleanMathForPdf(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/\$\$/g, "")
    .replace(/\$/g, "")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\sqrt\{([^{}]*)\}/g, "sqrt($1)")
    .replace(/\\text\{([^{}]*)\}/g, "$1")
    .replace(/\\mathbf\{([^{}]*)\}/g, "$1")
    .replace(/\\operatorname\{([^{}]*)\}/g, "$1")
    .replace(/\\mathbb\{R\}/g, "R")
    .replace(/\\begin\{bmatrix\}/g, "[")
    .replace(/\\end\{bmatrix\}/g, "]")
    .replace(/\\\\/g, "; ")
    .replace(/\\left|\\right/g, "")
    .replace(/\\displaystyle/g, "")
    .replace(/\\Omega/g, "Ohm")
    .replace(/\\mu/g, "u")
    .replace(/\\pi/g, "pi")
    .replace(/\\lambda/g, "lambda")
    .replace(/\\omega/g, "omega")
    .replace(/\\zeta/g, "zeta")
    .replace(/\\beta/g, "beta")
    .replace(/\\alpha/g, "alpha")
    .replace(/\\sigma/g, "sigma")
    .replace(/\\phi/g, "phi")
    .replace(/\\psi/g, "psi")
    .replace(/\\theta/g, "theta")
    .replace(/\\delta/g, "delta")
    .replace(/\\eta/g, "eta")
    .replace(/\\epsilon|\\varepsilon/g, "eps")
    .replace(/\\rho/g, "rho")
    .replace(/\\tau/g, "tau")
    .replace(/\\infty/g, "inf")
    .replace(/\\pm/g, "+/-")
    .replace(/\\le/g, "<=")
    .replace(/\\ge/g, ">=")
    .replace(/\\neq/g, "!=")
    .replace(/\\approx/g, "~=")
    .replace(/\\times/g, "x")
    .replace(/\\cdot/g, "*")
    .replace(/\\to/g, "->")
    .replace(/\\Rightarrow|\\implies/g, "=>")
    .replace(/\\iff/g, "<=>")
    .replace(/\\sum/g, "Sum")
    .replace(/\\int/g, "Int")
    .replace(/\\oint/g, "ContourInt")
    .replace(/\\partial/g, "d")
    .replace(/\\nabla/g, "del")
    .replace(/\\neg/g, "NOT ")
    .replace(/\\lor/g, " OR ")
    .replace(/\\land/g, " AND ")
    .replace(/\\in/g, " in ")
    .replace(/\\notin/g, " not in ")
    .replace(/\\subset/g, " subset ")
    .replace(/\\subseteq/g, " <= ")
    .replace(/\\emptyset/g, "{}")
    .replace(/\\cap/g, " intersect ")
    .replace(/\\angle/g, " angle ")
    .replace(/\\parallel/g, " || ")
    .replace(/\\det/g, "det")
    .replace(/\\lim/g, "lim")
    .replace(/\\ln/g, "ln")
    .replace(/\\log/g, "log")
    .replace(/\\sin/g, "sin")
    .replace(/\\cos/g, "cos")
    .replace(/\\tan/g, "tan")
    .replace(/\\exp/g, "exp")
    .replace(/\\bar\{([^{}]*)\}/g, "$1_bar")
    .replace(/\\hat\{([^{}]*)\}/g, "$1_hat")
    .replace(/\\dot\{([^{}]*)\}/g, "$1'")
    .replace(/\\bmod/g, " mod ")
    .replace(/\\%/g, "%")
    .replace(/\\,/g, " ")
    .replace(/\\;/g, " ")
    .replace(/\\ /g, " ")
    .replace(/\\\{/g, "{")
    .replace(/\\\}/g, "}")
    .replace(/\s+/g, " ")
    .trim();
}

function formatStudentAnswer(q: EvaluatedQuestionItem): string {
  if (q.status === "UNATTEMPTED") return "Unattempted";
  if (q.questionType === "NAT") return q.studentNatResponse || "Unattempted";
  return q.studentOptions.length > 0 ? q.studentOptions.join(", ") : "Unattempted";
}

function formatCorrectAnswer(q: EvaluatedQuestionItem): string {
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
    return q.natAnswer !== null && q.natAnswer !== undefined ? String(q.natAnswer) : "-";
  }
  return q.correctOptions.join(", ");
}

function drawPageHeaderAndFooter(doc: jsPDF, result: TestResultDTO, reportLabel: string) {
  const pageCount = doc.getNumberOfPages();
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    if (i > 1) {
      doc.setFillColor(...NAVY);
      doc.rect(0, 0, pageW, 12, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.text(
        `GATE CBT MOCK TEST  |  ${result.testTitle} (${result.paperCode})`,
        14,
        7.8
      );
      doc.setFont("helvetica", "normal");
      doc.text(reportLabel, pageW - 14, 7.8, { align: "right" });
    }

    doc.setDrawColor(209, 213, 219);
    doc.line(14, pageH - 12, pageW - 14, pageH - 12);
    doc.setTextColor(...TEXT_MUTED);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(
      `Attempt ID: ${result.attemptId}  |  Generated: ${formatDateTime(new Date().toISOString())}`,
      14,
      pageH - 7
    );
    doc.text(`Page ${i} of ${pageCount}`, pageW - 14, pageH - 7, { align: "right" });
  }
}

function buildFileName(result: TestResultDTO, type: PdfReportType): string {
  const suffix =
    type === "COMPLETE"
      ? "Complete-Report"
      : type === "QUESTION_PAPER"
        ? "Question-Paper"
        : type === "ANSWER_KEY"
          ? "Answer-Key"
          : "Detailed-Solutions";
  return `GATE-${result.paperCode}-${result.testCode}-${suffix}.pdf`;
}

export function generatePdfReport(result: TestResultDTO, type: PdfReportType = "COMPLETE"): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentW = pageW - margin * 2;

  const ensureSpace = (currentY: number, needed: number): number => {
    if (currentY + needed > pageH - 18) {
      doc.addPage();
      return 20;
    }
    return currentY;
  };

  if (type === "COMPLETE") {
    // ====================================================
    // PAGE 1: COVER PAGE & SCORECARD
    // ====================================================
    doc.setFillColor(...NAVY);
    doc.rect(0, 0, pageW, 64, "F");

    doc.setTextColor(207, 226, 243);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("GATE CBT MOCK TEST  •  OFFICIAL-STYLE EXAMINATION REPORT", margin, 20);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text(`GATE ${result.paperCode}`, margin, 34);
    doc.setFontSize(13);
    doc.setFont("helvetica", "normal");
    doc.text(result.paperName, margin, 43);

    doc.setFontSize(10.5);
    doc.setTextColor(219, 234, 254);
    doc.text(result.testTitle, margin, 54);

    // Big Scorecard Banner
    doc.setFillColor(...LIGHT_BLUE);
    doc.setDrawColor(...BLUE);
    doc.setLineWidth(0.6);
    doc.roundedRect(margin, 76, contentW, 44, 2, 2, "FD");

    doc.setTextColor(...NAVY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("TOTAL SCORE OBTAINED", margin + 8, 86);
    doc.setFontSize(30);
    doc.text(`${roundTo(result.marksObtained, 2)} / ${result.totalMarks}`, margin + 8, 102);
    doc.setFontSize(9.5);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(`Percentage: ${result.percentage}%  |  Negative Marks: -${result.negativeMarks}`, margin + 8, 112);

    // Accuracy box on right
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(pageW - margin - 62, 82, 54, 32, 2, 2, "FD");
    doc.setTextColor(...GREEN);
    doc.setFontSize(18);
    doc.text(`${result.accuracy}%`, pageW - margin - 35, 97, { align: "center" });
    doc.setFontSize(8.5);
    doc.setTextColor(...TEXT_MUTED);
    doc.text("ACCURACY", pageW - margin - 35, 105, { align: "center" });

    // Examination Metadata Table
    autoTable(doc, {
      startY: 132,
      margin: { left: margin, right: margin },
      head: [["Examination Field", "Details"]],
      body: [
        ["Candidate Mode", "Guest Candidate (Anonymous CBT Session)"],
        ["Paper / Code", `GATE ${result.paperCode} — ${result.testCode} (Year ${result.examYear})`],
        ["Mock Examination", result.testTitle],
        ["Test / Attempt ID", result.attemptId],
        ["Examination Date", formatDateTime(result.startedAt)],
        ["Start Time", formatDateTime(result.startedAt)],
        ["Submission Time", `${formatDateTime(result.submittedAt)} (${result.status === "AUTO_SUBMITTED" ? "Auto-Submitted" : "Submitted"})`],
        ["Scheduled Duration", `${result.durationMinutes} Minutes`],
        ["Time Consumed", formatDurationLabel(result.timeConsumedSec)],
        ["Maximum Marks", String(result.totalMarks)],
        ["Marks Obtained", String(roundTo(result.marksObtained, 2))],
        ["Overall Percentage", `${result.percentage}%`],
        ["Accuracy", `${result.accuracy}%`],
      ],
      headStyles: { fillColor: NAVY, textColor: 255, fontSize: 10 },
      bodyStyles: { fontSize: 9.5, textColor: TEXT_DARK },
      columnStyles: { 0: { fontStyle: "bold", cellWidth: 62 } },
      theme: "grid",
    });

    // ====================================================
    // PAGE 2: OVERALL PERFORMANCE
    // ====================================================
    doc.addPage();
    let y = 22;
    doc.setTextColor(...NAVY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text("Overall Performance Summary", margin, y);
    y += 8;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Metric", "Value", "Metric", "Value"]],
      body: [
        ["Total Questions", String(result.totalQuestions), "Attempted Questions", String(result.attemptedCount)],
        ["Correct Answers", String(result.correctCount), "Incorrect Answers", String(result.incorrectCount)],
        ["Unattempted Questions", String(result.unattemptedCount), "Attempt Percentage", `${result.attemptPercentage}%`],
        ["Total Score", `${roundTo(result.marksObtained, 2)} / ${result.totalMarks}`, "Negative Marks", `-${result.negativeMarks}`],
        ["General Aptitude Score", `${result.gaMarksObtained} / ${result.gaMaxMarks}`, "Technical Section Score", `${result.techMarksObtained} / ${result.techMaxMarks}`],
      ],
      headStyles: { fillColor: NAVY, textColor: 255, fontSize: 9.5 },
      bodyStyles: { fontSize: 9.5, textColor: TEXT_DARK },
      columnStyles: { 0: { fontStyle: "bold" }, 2: { fontStyle: "bold" } },
      theme: "grid",
    });

    y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 60) + 14;

    // Horizontal Stacked Bar for Question Outcomes
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...NAVY);
    doc.text("Question Outcome Distribution", margin, y);
    y += 6;

    const barH = 14;
    const totalQ = Math.max(1, result.totalQuestions);
    const wCorrect = (result.correctCount / totalQ) * contentW;
    const wIncorrect = (result.incorrectCount / totalQ) * contentW;
    const wUnatt = contentW - wCorrect - wIncorrect;

    doc.setFillColor(...GREEN);
    if (wCorrect > 0) doc.rect(margin, y, wCorrect, barH, "F");
    doc.setFillColor(...RED);
    if (wIncorrect > 0) doc.rect(margin + wCorrect, y, wIncorrect, barH, "F");
    doc.setFillColor(...GREY);
    if (wUnatt > 0) doc.rect(margin + wCorrect + wIncorrect, y, wUnatt, barH, "F");

    y += barH + 7;
    doc.setFontSize(9);
    doc.setTextColor(...TEXT_DARK);
    doc.setFillColor(...GREEN);
    doc.rect(margin, y - 3, 4, 4, "F");
    doc.text(`Correct: ${result.correctCount} (${roundTo((result.correctCount / totalQ) * 100, 1)}%)`, margin + 6, y);

    doc.setFillColor(...RED);
    doc.rect(margin + 58, y - 3, 4, 4, "F");
    doc.text(`Incorrect: ${result.incorrectCount} (${roundTo((result.incorrectCount / totalQ) * 100, 1)}%)`, margin + 64, y);

    doc.setFillColor(...GREY);
    doc.rect(margin + 118, y - 3, 4, 4, "F");
    doc.text(`Unattempted: ${result.unattemptedCount} (${roundTo((result.unattemptedCount / totalQ) * 100, 1)}%)`, margin + 124, y);

    // ====================================================
    // PAGE 3: SUBJECT-WISE ANALYSIS + VECTOR CHART
    // ====================================================
    doc.addPage();
    y = 22;
    doc.setTextColor(...NAVY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text("Subject-Wise Performance Analysis", margin, y);
    y += 6;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Subject", "Total", "Marks Avail.", "Marks Obt.", "Correct", "Wrong", "Unatt.", "Accuracy"]],
      body: result.subjectBreakdown.map((s) => [
        s.subjectName,
        String(s.totalQuestions),
        String(roundTo(s.marksAvailable, 2)),
        String(roundTo(s.marksObtained, 2)),
        String(s.correct),
        String(s.incorrect),
        String(s.unattempted),
        `${s.accuracy}%`,
      ]),
      headStyles: { fillColor: NAVY, textColor: 255, fontSize: 8.5 },
      bodyStyles: { fontSize: 8.5, textColor: TEXT_DARK },
      columnStyles: { 0: { fontStyle: "bold", cellWidth: 58 } },
      theme: "grid",
    });

    y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 80) + 12;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...NAVY);
    doc.text("Subject Accuracy Comparison (%)", margin, y);
    y += 7;

    for (const s of result.subjectBreakdown) {
      y = ensureSpace(y, 10);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...TEXT_DARK);
      const label = s.subjectName.length > 30 ? `${s.subjectName.slice(0, 28)}..` : s.subjectName;
      doc.text(label, margin, y + 3.5);
      const barX = margin + 56;
      const barMaxW = contentW - 72;
      doc.setFillColor(230, 235, 240);
      doc.rect(barX, y, barMaxW, 5, "F");
      const fillW = Math.max(0, Math.min(100, s.accuracy)) * (barMaxW / 100);
      doc.setFillColor(...(s.accuracy >= 65 ? GREEN : s.accuracy >= 35 ? BLUE : RED));
      if (fillW > 0) doc.rect(barX, y, fillW, 5, "F");
      doc.setTextColor(...NAVY);
      doc.text(`${s.accuracy}%`, pageW - margin, y + 3.5, { align: "right" });
      y += 8;
    }

    // ====================================================
    // PAGE 4: TIME MANAGEMENT ANALYSIS
    // ====================================================
    doc.addPage();
    y = 22;
    doc.setTextColor(...NAVY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text("Time Management Analysis", margin, y);
    y += 7;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Time Metric", "Value"]],
      body: [
        ["Total Time Consumed", formatDurationLabel(result.timeAnalysis.totalTimeSec)],
        ["Average Time per Question", formatDurationLabel(result.timeAnalysis.averageTimePerQuestionSec)],
        ["Average Time per Attempted Question", formatDurationLabel(result.timeAnalysis.averageTimeAttemptedSec)],
        [
          "Fastest Question (Visited)",
          result.timeAnalysis.fastestQuestion
            ? `Q${result.timeAnalysis.fastestQuestion.questionNumber} (${result.timeAnalysis.fastestQuestion.subjectName}) — ${formatDurationLabel(result.timeAnalysis.fastestQuestion.timeSpentSec)}`
            : "N/A",
        ],
        [
          "Slowest Question",
          result.timeAnalysis.slowestQuestion
            ? `Q${result.timeAnalysis.slowestQuestion.questionNumber} (${result.timeAnalysis.slowestQuestion.subjectName}) — ${formatDurationLabel(result.timeAnalysis.slowestQuestion.timeSpentSec)}`
            : "N/A",
        ],
      ],
      headStyles: { fillColor: NAVY, textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 9, textColor: TEXT_DARK },
      columnStyles: { 0: { fontStyle: "bold", cellWidth: 68 } },
      theme: "grid",
    });

    y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 50) + 10;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Subject", "Time Spent", "Share (%)"]],
      body: result.timeAnalysis.subjectTimeDistribution.map((item) => [
        item.subjectName,
        formatDurationLabel(item.timeSpentSec),
        `${item.percentage}%`,
      ]),
      headStyles: { fillColor: BLUE, textColor: 255, fontSize: 8.5 },
      bodyStyles: { fontSize: 8.5 },
      theme: "grid",
    });

    y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 60) + 10;

    if (result.timeAnalysis.excessiveTimeQuestions.length > 0) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.setTextColor(...NAVY);
      doc.text("Questions Taking Excessive Time", margin, y);
      y += 4;
      autoTable(doc, {
        startY: y,
        margin: { left: margin, right: margin },
        head: [["Q#", "Subject", "Type", "Time Spent", "Outcome"]],
        body: result.timeAnalysis.excessiveTimeQuestions.map((q) => [
          `Q${q.questionNumber}`,
          q.subjectName,
          q.questionType,
          formatDurationLabel(q.timeSpentSec),
          q.status,
        ]),
        headStyles: { fillColor: RED, textColor: 255, fontSize: 8.5 },
        bodyStyles: { fontSize: 8.5 },
        theme: "grid",
      });
    }

    // ====================================================
    // REMAINING PAGES: ALL 65 QUESTIONS WITH SOLUTIONS
    // ====================================================
    doc.addPage();
    y = 22;
    doc.setTextColor(...NAVY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text("Complete Question-Wise Review & Detailed Solutions (Q1–Q65)", margin, y);
    y += 8;

    for (const q of result.questionBreakdown) {
      const statementLines = doc.splitTextToSize(cleanMathForPdf(q.statement), contentW - 8);
      const optionLines = q.options.flatMap((o) =>
        doc.splitTextToSize(`(${o.label}) ${cleanMathForPdf(o.content)}`, contentW - 12)
      );
      const expLines = doc.splitTextToSize(
        `Explanation: ${cleanMathForPdf(q.explanation)}`,
        contentW - 8
      );
      const stepLines = q.solutionSteps.flatMap((st, idx) =>
        doc.splitTextToSize(`Step ${idx + 1}: ${cleanMathForPdf(st)}`, contentW - 12)
      );

      const estHeight =
        14 +
        statementLines.length * 4.2 +
        optionLines.length * 4 +
        14 +
        expLines.length * 4 +
        stepLines.length * 3.8 +
        8;

      y = ensureSpace(y, Math.min(estHeight, 120));

      // Header strip colored by status
      const badgeColor =
        q.status === "CORRECT" ? GREEN : q.status === "INCORRECT" ? RED : GREY;
      doc.setFillColor(...LIGHT_BLUE);
      doc.setDrawColor(209, 213, 219);
      doc.rect(margin, y, contentW, 7.5, "FD");
      doc.setFillColor(...badgeColor);
      doc.rect(margin, y, 2.5, 7.5, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(...NAVY);
      doc.text(
        `Q${q.questionNumber}  |  ${q.subjectName} (${q.topicName})  |  ${q.questionType}  |  ${q.marksAvailable}M`,
        margin + 5,
        y + 5
      );
      doc.setTextColor(...badgeColor);
      doc.text(
        `${q.status}  (${q.marksAwarded >= 0 ? "+" : ""}${roundTo(q.marksAwarded, 2)}M)`,
        pageW - margin - 2,
        y + 5,
        { align: "right" }
      );
      y += 11;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...TEXT_DARK);
      for (const line of statementLines) {
        y = ensureSpace(y, 5);
        doc.text(line, margin + 3, y);
        y += 4.2;
      }
      y += 1;

      if (optionLines.length > 0) {
        doc.setFontSize(8.5);
        doc.setTextColor(60, 60, 60);
        for (const line of optionLines) {
          y = ensureSpace(y, 4.5);
          doc.text(line, margin + 6, y);
          y += 3.9;
        }
        y += 1.5;
      }

      y = ensureSpace(y, 8);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.2);
      doc.setTextColor(...NAVY);
      doc.text(
        `Your Answer: ${formatStudentAnswer(q)}    |    Correct Answer: ${formatCorrectAnswer(q)}    |    Negative: -${q.negativeDeducted}    |    Time: ${formatDurationLabel(q.timeSpentSec)}`,
        margin + 3,
        y
      );
      y += 5;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.2);
      doc.setTextColor(50, 50, 50);
      for (const line of expLines) {
        y = ensureSpace(y, 4.5);
        doc.text(line, margin + 3, y);
        y += 3.9;
      }
      for (const line of stepLines) {
        y = ensureSpace(y, 4.5);
        doc.text(line, margin + 6, y);
        y += 3.7;
      }
      y += 5;
      doc.setDrawColor(229, 231, 235);
      doc.line(margin, y - 2, pageW - margin, y - 2);
    }
  } else if (type === "QUESTION_PAPER") {
    doc.setFillColor(...NAVY);
    doc.rect(0, 0, pageW, 30, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(`${result.testTitle} — Question Paper`, margin, 15);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(
      `GATE ${result.paperCode}  |  Duration: ${result.durationMinutes} min  |  Max Marks: ${result.totalMarks}  |  Total Questions: ${result.totalQuestions}`,
      margin,
      23
    );

    let y = 40;
    for (const q of result.questionBreakdown) {
      const statementLines = doc.splitTextToSize(
        `Q${q.questionNumber}. [${q.questionType}, ${q.marksAvailable}M] ${cleanMathForPdf(q.statement)}`,
        contentW
      );
      const optLines = q.options.flatMap((o) =>
        doc.splitTextToSize(`(${o.label}) ${cleanMathForPdf(o.content)}`, contentW - 8)
      );
      y = ensureSpace(y, (statementLines.length + optLines.length) * 4.2 + 6);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(...TEXT_DARK);
      for (const l of statementLines) {
        doc.text(l, margin, y);
        y += 4.3;
      }
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      for (const l of optLines) {
        doc.text(l, margin + 5, y);
        y += 4;
      }
      y += 4;
    }
  } else if (type === "ANSWER_KEY") {
    doc.setTextColor(...NAVY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text(`${result.testTitle} — Official Answer Key`, margin, 22);
    autoTable(doc, {
      startY: 28,
      margin: { left: margin, right: margin },
      head: [["Q#", "Section", "Subject", "Type", "Marks", "Correct Answer", "Your Response", "Status"]],
      body: result.questionBreakdown.map((q) => [
        `Q${q.questionNumber}`,
        q.sectionName === "General Aptitude" ? "GA" : "Tech",
        q.subjectCode,
        q.questionType,
        String(q.marksAvailable),
        formatCorrectAnswer(q),
        formatStudentAnswer(q),
        q.status,
      ]),
      headStyles: { fillColor: NAVY, textColor: 255, fontSize: 8.5 },
      bodyStyles: { fontSize: 8 },
      theme: "grid",
    });
  } else {
    // SOLUTIONS
    doc.setTextColor(...NAVY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text(`${result.testTitle} — Detailed Solutions`, margin, 22);
    let y = 30;
    for (const q of result.questionBreakdown) {
      const expLines = doc.splitTextToSize(cleanMathForPdf(q.explanation), contentW - 6);
      const stepLines = q.solutionSteps.flatMap((st, idx) =>
        doc.splitTextToSize(`${idx + 1}. ${cleanMathForPdf(st)}`, contentW - 10)
      );
      y = ensureSpace(y, (expLines.length + stepLines.length) * 4 + 14);
      doc.setFillColor(...LIGHT_BLUE);
      doc.rect(margin, y, contentW, 6.5, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(...NAVY);
      doc.text(
        `Q${q.questionNumber} (${q.subjectCode} • ${q.questionType} • ${q.marksAvailable}M) — Correct: ${formatCorrectAnswer(q)}`,
        margin + 3,
        y + 4.5
      );
      y += 10;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(...TEXT_DARK);
      for (const l of expLines) {
        y = ensureSpace(y, 4.2);
        doc.text(l, margin + 3, y);
        y += 4;
      }
      for (const l of stepLines) {
        y = ensureSpace(y, 4.2);
        doc.text(l, margin + 6, y);
        y += 3.9;
      }
      y += 4;
    }
  }

  const labelMap: Record<PdfReportType, string> = {
    COMPLETE: "Complete Examination Report",
    QUESTION_PAPER: "Question Paper",
    ANSWER_KEY: "Answer Key",
    SOLUTIONS: "Detailed Solutions",
  };
  drawPageHeaderAndFooter(doc, result, labelMap[type]);
  doc.save(buildFileName(result, type));
}
