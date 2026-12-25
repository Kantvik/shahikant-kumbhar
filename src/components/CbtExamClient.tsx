"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Clock,
  GraduationCap,
  Grid3X3,
  Loader2,
  UserCircle2,
  X,
} from "lucide-react";
import { MathText } from "./MathText";
import { ScientificCalculator } from "./ScientificCalculator";
import { deleteAttemptDraft, getAttemptDraft, saveAttemptDraft, saveHistoryEntry } from "@/lib/indexeddb";
import { formatTimeHMS, roundTo } from "@/lib/utils";
import type {
  AttemptDTO,
  MockTestSummaryDTO,
  PaletteStatus,
  PublicQuestionDTO,
  StudentResponseState,
  TestResultDTO,
} from "@/lib/types";

interface CbtExamClientProps {
  initialAttempt: AttemptDTO;
  test: MockTestSummaryDTO;
  questions: PublicQuestionDTO[];
}

function hasAnswer(resp: StudentResponseState | undefined, type: PublicQuestionDTO["questionType"]): boolean {
  if (!resp) return false;
  if (type === "NAT") return resp.natResponse.trim().length > 0;
  return resp.selectedOptions.length > 0;
}

export function CbtExamClient({ initialAttempt, test, questions }: CbtExamClientProps) {
  const router = useRouter();
  const [currentQNum, setCurrentQNum] = useState<number>(initialAttempt.currentQuestion || 1);
  const [responses, setResponses] = useState<Record<number, StudentResponseState>>(
    () => ({ ...initialAttempt.responses })
  );
  const [calcOpen, setCalcOpen] = useState(false);
  const [paletteDrawerOpen, setPaletteDrawerOpen] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [syncState, setSyncState] = useState<"idle" | "saving" | "saved" | "offline">("idle");
  const [warningBanner, setWarningBanner] = useState<string | null>(null);
  const [showNatPad, setShowNatPad] = useState(false);

  // Strict Fullscreen Proctoring State (3 warnings -> auto-submit)
  const MAX_WARNINGS = 3;
  const [isFullscreen, setIsFullscreen] = useState<boolean>(true);
  const [proctorWarnings, setProctorWarnings] = useState<number>(0);
  const [proctorModalMsg, setProctorModalMsg] = useState<string | null>(null);
  const lastViolationAtRef = useRef<number>(0);
  const proctorWarningsRef = useRef<number>(0);
  const examArmedRef = useRef<boolean>(false);

  const triggeredWarningsRef = useRef<Set<number>>(new Set());
  const submittedRef = useRef(false);
  const responsesRef = useRef(responses);
  const currentQRef = useRef(currentQNum);
  const elapsedRef = useRef(initialAttempt.timeConsumedSec || 0);

  responsesRef.current = responses;
  currentQRef.current = currentQNum;

  const expiresAtMs = useMemo(() => new Date(initialAttempt.expiresAt).getTime(), [initialAttempt.expiresAt]);
  const [remainingSec, setRemainingSec] = useState<number>(() =>
    Math.max(0, Math.floor((expiresAtMs - Date.now()) / 1000))
  );

  // Restore draft backup from localStorage / IndexedDB on mount (refresh recovery)
  useEffect(() => {
    const lsKey = `gate_cbt_draft_${initialAttempt.id}`;
    try {
      const raw = window.localStorage.getItem(lsKey);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          responses?: Record<number, StudentResponseState>;
          currentQuestion?: number;
        };
        if (parsed.responses) {
          setResponses((prev) => ({ ...prev, ...parsed.responses }));
        }
        if (parsed.currentQuestion && parsed.currentQuestion >= 1 && parsed.currentQuestion <= questions.length) {
          setCurrentQNum(parsed.currentQuestion);
        }
      }
    } catch {
      // ignore localStorage read error
    }

    void getAttemptDraft(initialAttempt.id).then((draft) => {
      if (draft?.responses) {
        setResponses((prev) => {
          const merged = { ...prev };
          for (const [k, v] of Object.entries(draft.responses)) {
            const n = Number(k);
            if (!Number.isInteger(n) || !v) continue;
            const localResp = v as StudentResponseState;
            const cur = merged[n];
            if (!cur || new Date(localResp.updatedAt) > new Date(cur.updatedAt)) {
              merged[n] = localResp;
            }
          }
          return merged;
        });
      }
    });
  }, [initialAttempt.id, questions.length]);

  const currentQuestion = useMemo(
    () => questions.find((q) => q.questionNumber === currentQNum) ?? questions[0],
    [questions, currentQNum]
  );

  const currentResp = responses[currentQuestion.questionNumber] ?? {
    questionId: currentQuestion.id,
    questionNumber: currentQuestion.questionNumber,
    selectedOptions: [],
    natResponse: "",
    paletteStatus: "NOT_ANSWERED" as PaletteStatus,
    timeSpentSec: 0,
    visitCount: 1,
    updatedAt: new Date().toISOString(),
  };

  // Persist helper (localStorage + IndexedDB + backend API)
  const syncToServer = useCallback(
    async (
      nextResponses: Record<number, StudentResponseState>,
      nextQ: number,
      changedKeys?: number[]
    ) => {
      const lsKey = `gate_cbt_draft_${initialAttempt.id}`;
      try {
        window.localStorage.setItem(
          lsKey,
          JSON.stringify({ currentQuestion: nextQ, responses: nextResponses, updatedAt: new Date().toISOString() })
        );
      } catch {
        // ignore quota errors
      }
      void saveAttemptDraft({
        attemptId: initialAttempt.id,
        testId: test.id,
        expiresAt: initialAttempt.expiresAt,
        currentQuestion: nextQ,
        responses: nextResponses as unknown as Record<string, unknown>,
        updatedAt: new Date().toISOString(),
      });

      const payloadResponses: Record<string, Partial<StudentResponseState>> = {};
      if (changedKeys && changedKeys.length > 0) {
        for (const k of changedKeys) {
          if (nextResponses[k]) payloadResponses[String(k)] = nextResponses[k];
        }
      } else {
        for (const [k, v] of Object.entries(nextResponses)) {
          payloadResponses[k] = v;
        }
      }

      setSyncState("saving");
      try {
        const res = await fetch(`/api/attempts/${initialAttempt.id}/responses`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            currentQuestion: nextQ,
            timeConsumedSec: elapsedRef.current,
            responses: payloadResponses,
          }),
        });
        if (res.ok) setSyncState("saved");
        else setSyncState("offline");
      } catch {
        setSyncState("offline");
      }
    },
    [initialAttempt.id, initialAttempt.expiresAt, test.id]
  );

  // Submit handler (handles manual & auto submit, duplicate-safe)
  const executeSubmit = useCallback(
    async (autoSubmit = false) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setSubmitting(true);
      setSubmitModalOpen(false);
      try {
        const res = await fetch(`/api/attempts/${initialAttempt.id}/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            autoSubmit,
            timeConsumedSec: elapsedRef.current,
            finalResponses: responsesRef.current,
          }),
        });
        const data = (await res.json()) as { result?: TestResultDTO; error?: string };
        if (!res.ok || !data.result) {
          throw new Error(data.error || "Failed to submit examination.");
        }
        // Save full report snapshot to IndexedDB local history
        await saveHistoryEntry({
          attemptId: data.result.attemptId,
          testId: data.result.testId,
          testTitle: data.result.testTitle,
          testCode: data.result.testCode,
          paperCode: data.result.paperCode,
          paperName: data.result.paperName,
          examYear: data.result.examYear,
          date: data.result.submittedAt,
          startedAt: data.result.startedAt,
          submittedAt: data.result.submittedAt,
          durationMinutes: data.result.durationMinutes,
          timeConsumedSec: data.result.timeConsumedSec,
          totalMarks: data.result.totalMarks,
          marksObtained: data.result.marksObtained,
          correctCount: data.result.correctCount,
          incorrectCount: data.result.incorrectCount,
          unattemptedCount: data.result.unattemptedCount,
          accuracy: data.result.accuracy,
          percentage: data.result.percentage,
          result: data.result,
        });
        // Clear active draft backups
        window.localStorage.removeItem(`gate_cbt_draft_${initialAttempt.id}`);
        void deleteAttemptDraft(initialAttempt.id);
        router.replace(`/exam/${test.id}/result/${initialAttempt.id}`);
      } catch (err) {
        submittedRef.current = false;
        setSubmitting(false);
        setWarningBanner(
          err instanceof Error
            ? `Submission error: ${err.message}. Please retry.`
            : "Submission error. Please retry."
        );
      }
    },
    [initialAttempt.id, router, test.id]
  );

  // Authoritative countdown timer + per-question time tracking + warning alerts
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (submittedRef.current) return;
      const now = Date.now();
      const left = Math.max(0, Math.floor((expiresAtMs - now) / 1000));
      setRemainingSec(left);
      elapsedRef.current = Math.max(
        elapsedRef.current + 1,
        Math.min(test.durationMinutes * 60, test.durationMinutes * 60 - left)
      );

      // Increment time spent on active question
      const qn = currentQRef.current;
      setResponses((prev) => {
        const cur = prev[qn];
        if (!cur) return prev;
        return {
          ...prev,
          [qn]: { ...cur, timeSpentSec: (cur.timeSpentSec || 0) + 1 },
        };
      });

      // Warning thresholds (30, 15, 5, 1 minutes)
      for (const mins of [30, 15, 5, 1]) {
        if (left === mins * 60 && !triggeredWarningsRef.current.has(mins)) {
          triggeredWarningsRef.current.add(mins);
          setWarningBanner(
            `Time Alert: ${mins} ${mins === 1 ? "minute" : "minutes"} remaining! Your answers are saved automatically.`
          );
        }
      }

      if (left <= 0) {
        window.clearInterval(interval);
        void executeSubmit(true);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [expiresAtMs, test.durationMinutes, executeSubmit]);

  // Restore persisted proctor warning count & detect initial fullscreen state
  useEffect(() => {
    const warnKey = `gate_cbt_warnings_${initialAttempt.id}`;
    try {
      const saved = Number(window.localStorage.getItem(warnKey) || "0");
      if (Number.isFinite(saved) && saved > 0) {
        proctorWarningsRef.current = saved;
        setProctorWarnings(saved);
      }
    } catch {
      // ignore
    }
    const active = Boolean(document.fullscreenElement);
    setIsFullscreen(active);
    if (active) examArmedRef.current = true;
  }, [initialAttempt.id]);

  // Monitor fullscreen exit, tab switching, and app switching (blur)
  useEffect(() => {
    const warnKey = `gate_cbt_warnings_${initialAttempt.id}`;

    const recordViolation = (reason: string) => {
      if (submittedRef.current) return;
      if (!examArmedRef.current) return;
      const now = Date.now();
      // Debounce rapid duplicate events (e.g. blur + visibilitychange + fullscreenchange together)
      if (now - lastViolationAtRef.current < 1000) return;
      lastViolationAtRef.current = now;

      const nextCount = proctorWarningsRef.current + 1;
      proctorWarningsRef.current = nextCount;
      setProctorWarnings(nextCount);
      try {
        window.localStorage.setItem(warnKey, String(nextCount));
      } catch {
        // ignore
      }

      if (nextCount >= MAX_WARNINGS) {
        setProctorModalMsg(
          `Warning ${nextCount} of ${MAX_WARNINGS}: ${reason}. Maximum warnings reached — your examination is being auto-submitted now.`
        );
        window.setTimeout(() => {
          void executeSubmit(true);
        }, 600);
      } else {
        setProctorModalMsg(
          `Warning ${nextCount} of ${MAX_WARNINGS}: ${reason}. Please stay in fullscreen mode without switching applications. After ${MAX_WARNINGS} warnings, your paper will be auto-submitted.`
        );
      }
    };

    const onFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (active) {
        examArmedRef.current = true;
      } else {
        recordViolation("You exited fullscreen mode");
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        recordViolation("You switched tabs or minimized the browser");
      }
    };

    const onWindowBlur = () => {
      // Only flag when document loses window focus (e.g. switching to another app)
      recordViolation("Focus moved to another application or window");
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onWindowBlur);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [initialAttempt.id, executeSubmit]);

  async function enterFullscreen() {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      examArmedRef.current = true;
      setIsFullscreen(true);
      if (proctorWarningsRef.current < MAX_WARNINGS) {
        setProctorModalMsg(null);
      }
    } catch {
      // Even if browser denies fullscreen API, let user acknowledge warning
      examArmedRef.current = true;
      setIsFullscreen(true);
      if (proctorWarningsRef.current < MAX_WARNINGS) {
        setProctorModalMsg(null);
      }
    }
  }

  // Periodic background sync every 25 seconds
  useEffect(() => {
    const syncTimer = window.setInterval(() => {
      if (!submittedRef.current) {
        void syncToServer(responsesRef.current, currentQRef.current);
      }
    }, 25000);
    return () => window.clearInterval(syncTimer);
  }, [syncToServer]);

  // Navigate to any question and mark NOT_VISITED -> NOT_ANSWERED automatically
  function goToQuestion(targetNum: number) {
    if (targetNum < 1 || targetNum > questions.length) return;
    setPaletteDrawerOpen(false);
    setResponses((prev) => {
      const targetQ = questions.find((q) => q.questionNumber === targetNum);
      if (!targetQ) return prev;
      const existing = prev[targetNum];
      const nextStatus: PaletteStatus =
        existing?.paletteStatus === "NOT_VISITED" || !existing
          ? "NOT_ANSWERED"
          : existing.paletteStatus;
      const updated = {
        ...prev,
        [targetNum]: {
          questionId: targetQ.id,
          questionNumber: targetNum,
          selectedOptions: existing?.selectedOptions ?? [],
          natResponse: existing?.natResponse ?? "",
          paletteStatus: nextStatus,
          timeSpentSec: existing?.timeSpentSec ?? 0,
          visitCount: (existing?.visitCount ?? 0) + 1,
          updatedAt: new Date().toISOString(),
        },
      };
      void syncToServer(updated, targetNum, [targetNum, currentQNum]);
      return updated;
    });
    setCurrentQNum(targetNum);
  }

  function updateAnswerDraft(patch: Partial<Pick<StudentResponseState, "selectedOptions" | "natResponse">>) {
    const qn = currentQuestion.questionNumber;
    setResponses((prev) => {
      const existing = prev[qn] ?? currentResp;
      const merged: StudentResponseState = {
        ...existing,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      const answered = hasAnswer(merged, currentQuestion.questionType);
      // Automatically update status to ANSWERED if not marked for review
      if (answered && merged.paletteStatus !== "ANSWERED_AND_MARKED_FOR_REVIEW") {
        merged.paletteStatus =
          merged.paletteStatus === "MARKED_FOR_REVIEW"
            ? "ANSWERED_AND_MARKED_FOR_REVIEW"
            : "ANSWERED";
      } else if (!answered) {
        merged.paletteStatus =
          merged.paletteStatus === "ANSWERED_AND_MARKED_FOR_REVIEW"
            ? "MARKED_FOR_REVIEW"
            : merged.paletteStatus === "MARKED_FOR_REVIEW"
              ? "MARKED_FOR_REVIEW"
              : "NOT_ANSWERED";
      }
      const next = { ...prev, [qn]: merged };
      void syncToServer(next, qn, [qn]);
      return next;
    });
  }

  function handleSaveAndNext() {
    const qn = currentQuestion.questionNumber;
    const answered = hasAnswer(currentResp, currentQuestion.questionType);
    const nextQNum = qn < questions.length ? qn + 1 : 1;

    setResponses((prev) => {
      const cur = { ...(prev[qn] ?? currentResp) };
      cur.paletteStatus = answered ? "ANSWERED" : "NOT_ANSWERED";
      cur.updatedAt = new Date().toISOString();
      const targetQ = questions.find((q) => q.questionNumber === nextQNum);
      const nextObj = { ...prev, [qn]: cur };
      if (targetQ) {
        const tPrev = nextObj[nextQNum];
        nextObj[nextQNum] = {
          questionId: targetQ.id,
          questionNumber: nextQNum,
          selectedOptions: tPrev?.selectedOptions ?? [],
          natResponse: tPrev?.natResponse ?? "",
          paletteStatus:
            !tPrev || tPrev.paletteStatus === "NOT_VISITED"
              ? "NOT_ANSWERED"
              : tPrev.paletteStatus,
          timeSpentSec: tPrev?.timeSpentSec ?? 0,
          visitCount: (tPrev?.visitCount ?? 0) + 1,
          updatedAt: new Date().toISOString(),
        };
      }
      void syncToServer(nextObj, nextQNum, [qn, nextQNum]);
      return nextObj;
    });
    setCurrentQNum(nextQNum);
  }

  function handleMarkForReviewAndNext() {
    const qn = currentQuestion.questionNumber;
    const answered = hasAnswer(currentResp, currentQuestion.questionType);
    const nextQNum = qn < questions.length ? qn + 1 : 1;

    setResponses((prev) => {
      const cur = { ...(prev[qn] ?? currentResp) };
      cur.paletteStatus = answered ? "ANSWERED_AND_MARKED_FOR_REVIEW" : "MARKED_FOR_REVIEW";
      cur.updatedAt = new Date().toISOString();
      const targetQ = questions.find((q) => q.questionNumber === nextQNum);
      const nextObj = { ...prev, [qn]: cur };
      if (targetQ) {
        const tPrev = nextObj[nextQNum];
        nextObj[nextQNum] = {
          questionId: targetQ.id,
          questionNumber: nextQNum,
          selectedOptions: tPrev?.selectedOptions ?? [],
          natResponse: tPrev?.natResponse ?? "",
          paletteStatus:
            !tPrev || tPrev.paletteStatus === "NOT_VISITED"
              ? "NOT_ANSWERED"
              : tPrev.paletteStatus,
          timeSpentSec: tPrev?.timeSpentSec ?? 0,
          visitCount: (tPrev?.visitCount ?? 0) + 1,
          updatedAt: new Date().toISOString(),
        };
      }
      void syncToServer(nextObj, nextQNum, [qn, nextQNum]);
      return nextObj;
    });
    setCurrentQNum(nextQNum);
  }

  function handleClearResponse() {
    const qn = currentQuestion.questionNumber;
    setResponses((prev) => {
      const cur = { ...(prev[qn] ?? currentResp) };
      cur.selectedOptions = [];
      cur.natResponse = "";
      cur.paletteStatus = "NOT_ANSWERED";
      cur.updatedAt = new Date().toISOString();
      const next = { ...prev, [qn]: cur };
      void syncToServer(next, qn, [qn]);
      return next;
    });
  }

  // Live palette status counters
  const stats = useMemo(() => {
    let notVisited = 0;
    let notAnswered = 0;
    let answered = 0;
    let markedForReview = 0;
    let answeredAndReview = 0;

    for (const q of questions) {
      const st = responses[q.questionNumber]?.paletteStatus ?? "NOT_VISITED";
      if (st === "NOT_VISITED") notVisited += 1;
      else if (st === "NOT_ANSWERED") notAnswered += 1;
      else if (st === "ANSWERED") answered += 1;
      else if (st === "MARKED_FOR_REVIEW") markedForReview += 1;
      else if (st === "ANSWERED_AND_MARKED_FOR_REVIEW") answeredAndReview += 1;
    }

    return {
      total: questions.length,
      notVisited,
      notAnswered,
      answered,
      markedForReview,
      answeredAndReview,
      totalAnsweredForEval: answered + answeredAndReview,
      totalUnanswered: notVisited + notAnswered + markedForReview,
      totalMarked: markedForReview + answeredAndReview,
    };
  }, [questions, responses]);

  const gaQuestions = useMemo(
    () => questions.filter((q) => q.sectionName === "General Aptitude"),
    [questions]
  );
  const techQuestions = useMemo(
    () => questions.filter((q) => q.sectionName === "Technical Section"),
    [questions]
  );

  const isLowTime = remainingSec <= 300;
  const isWarnTime = remainingSec <= 900 && remainingSec > 300;

  function renderPaletteButton(q: PublicQuestionDTO) {
    const st = responses[q.questionNumber]?.paletteStatus ?? "NOT_VISITED";
    const isActive = q.questionNumber === currentQuestion.questionNumber;

    let styleClass = "border border-[#BDBDBD] bg-[#D9D9D9] text-[#222222] rounded-[2px]";
    if (st === "NOT_ANSWERED") {
      styleClass = "bg-[#E74C3C] text-white rounded-[2px] border border-[#c0392b]";
    } else if (st === "ANSWERED") {
      styleClass = "bg-[#28A745] text-white rounded-[2px] border border-[#1e7e34]";
    } else if (st === "MARKED_FOR_REVIEW") {
      styleClass = "bg-[#8E44AD] text-white rounded-full border border-[#6c3483]";
    } else if (st === "ANSWERED_AND_MARKED_FOR_REVIEW") {
      styleClass = "bg-[#5B2C83] text-white rounded-full border border-[#4a235a]";
    }

    return (
      <button
        key={q.id}
        type="button"
        onClick={() => goToQuestion(q.questionNumber)}
        className={`relative flex h-9 w-full items-center justify-center text-xs font-bold transition-transform hover:scale-105 ${styleClass} ${
          isActive ? "ring-2 ring-[#17365D] ring-offset-1" : ""
        }`}
        title={`Question ${q.questionNumber} — ${st.replace(/_/g, " ")}`}
      >
        {q.questionNumber}
        {st === "ANSWERED_AND_MARKED_FOR_REVIEW" && (
          <span
            className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border border-white bg-[#28A745]"
            aria-label="Answered"
          />
        )}
      </button>
    );
  }

  const paletteContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Candidate Info Panel */}
      <div className="flex items-center gap-3 border-b border-[#D1D5DB] bg-[#EAF2F8] px-3 py-2.5">
        <UserCircle2 className="h-9 w-9 shrink-0 text-[#17365D]" />
        <div className="min-w-0 leading-tight">
          <div className="truncate text-sm font-bold text-[#17365D]">Guest Candidate</div>
          <div className="truncate text-[11px] font-medium text-[#555555]">
            GATE {test.paperCode} • {currentQuestion.sectionName}
          </div>
        </div>
      </div>

      {/* Live Status Legend & Counters */}
      <div className="grid grid-cols-2 gap-x-2 gap-y-2 border-b border-[#D1D5DB] px-3 py-2.5 text-[11px]">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] bg-[#28A745] text-[11px] font-bold text-white">
            {stats.answered}
          </span>
          <span className="leading-tight text-[#333333]">Answered</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] bg-[#E74C3C] text-[11px] font-bold text-white">
            {stats.notAnswered}
          </span>
          <span className="leading-tight text-[#333333]">Not Answered</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border border-[#BDBDBD] bg-[#D9D9D9] text-[11px] font-bold text-[#222222]">
            {stats.notVisited}
          </span>
          <span className="leading-tight text-[#333333]">Not Visited</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8E44AD] text-[11px] font-bold text-white">
            {stats.markedForReview}
          </span>
          <span className="leading-tight text-[#333333]">Marked for Review</span>
        </div>
        <div className="col-span-2 flex items-center gap-1.5">
          <span className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#5B2C83] text-[11px] font-bold text-white">
            {stats.answeredAndReview}
            <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border border-white bg-[#28A745]" />
          </span>
          <span className="leading-tight text-[#333333]">
            Answered &amp; Marked for Review (evaluated)
          </span>
        </div>
      </div>

      {/* Palette Header */}
      <div className="bg-[#1F4E79] px-3 py-1.5 text-xs font-bold tracking-wide text-white">
        Question Palette — All {questions.length} Questions
      </div>

      {/* Scrollable 65-Question Grid */}
      <div className="flex-1 overflow-y-auto p-3 cbt-scroll">
        <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#17365D]">
          General Aptitude (Q1–Q{gaQuestions.length})
        </div>
        <div className="mb-4 grid grid-cols-5 gap-1.5">
          {gaQuestions.map((q) => renderPaletteButton(q))}
        </div>

        <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#17365D]">
          Technical Section (Q{gaQuestions.length + 1}–Q{questions.length})
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {techQuestions.map((q) => renderPaletteButton(q))}
        </div>
      </div>

      {/* Bottom Submit Area in Palette */}
      <div className="border-t border-[#D1D5DB] bg-[#F3F4F6] p-3">
        <button
          type="button"
          onClick={() => setSubmitModalOpen(true)}
          disabled={submitting}
          className="w-full rounded-[2px] bg-[#D93025] py-2.5 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#b7261d]"
        >
          Submit Test
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#F3F4F6] text-[#222222]">
      {/* A. Fixed Top Examination Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#0f2642] bg-[#17365D] px-3 text-white sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded border border-white/25 bg-[#1F4E79] sm:flex">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-sm font-bold">
              GATE {test.paperCode} — CBT
            </div>
            <div className="hidden truncate text-[10px] text-[#CFE2F3] sm:block">
              {test.paperName}
            </div>
          </div>
        </div>

        <div className="hidden max-w-md truncate px-3 text-center text-xs font-semibold text-[#EAF2F8] lg:block">
          {test.title}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="hidden text-xs font-medium text-[#CFE2F3] xl:inline">
            Candidate: <strong className="text-white">Guest</strong>
          </span>

          <span
            className={`hidden items-center gap-1 rounded-[2px] px-2 py-1 text-[11px] font-bold sm:inline-flex ${
              proctorWarnings === 0
                ? "bg-[#28A745] text-white"
                : proctorWarnings === 1
                  ? "bg-[#F39C12] text-[#111827]"
                  : "bg-[#D93025] text-white"
            }`}
            title="Fullscreen & Focus Warnings (auto-submits at 3)"
          >
            Warnings: {proctorWarnings}/{MAX_WARNINGS}
          </span>

          <div
            className={`flex items-center gap-1.5 rounded-[2px] px-2.5 py-1 font-mono text-sm font-bold ${
              isLowTime
                ? "bg-[#D93025] text-white"
                : isWarnTime
                  ? "bg-[#F39C12] text-[#111827]"
                  : "bg-[#1F4E79] text-white"
            }`}
            title="Remaining Time"
          >
            <Clock className="h-3.5 w-3.5" />
            <span>{formatTimeHMS(remainingSec)}</span>
          </div>

          <button
            type="button"
            onClick={() => setCalcOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/25 bg-[#1F4E79] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#2a6296]"
            title="Open Scientific Calculator"
          >
            <Calculator className="h-4 w-4" />
            <span className="hidden sm:inline">Calculator</span>
          </button>

          <button
            type="button"
            onClick={() => setPaletteDrawerOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-[2px] border border-white/25 bg-[#1F4E79] px-2 py-1.5 text-xs font-bold text-white lg:hidden"
            title="Toggle Question Palette"
          >
            <Grid3X3 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setSubmitModalOpen(true)}
            disabled={submitting}
            className="hidden rounded-[2px] bg-[#D93025] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white hover:bg-[#b7261d] sm:inline-block"
          >
            Submit
          </button>
        </div>
      </header>

      {/* Time Warning Banner */}
      {warningBanner && (
        <div className="flex items-center justify-between border-b border-[#F59E0B] bg-[#FEF3C7] px-4 py-1.5 text-xs font-semibold text-[#92400E]">
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            {warningBanner}
          </span>
          <button
            type="button"
            onClick={() => setWarningBanner(null)}
            className="rounded p-0.5 hover:bg-black/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Split CBT Area */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left: Sections + Info Bar + Question Area + Bottom Actions */}
        <div className="flex min-w-0 flex-1 flex-col bg-white">
          {/* Section Tabs */}
          <div className="flex shrink-0 items-center justify-between border-b border-[#D1D5DB] bg-[#EAF2F8] px-3 pt-1.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => goToQuestion(1)}
                className={`rounded-t-[2px] border border-b-0 px-3 py-1.5 text-xs font-bold transition-colors ${
                  currentQuestion.sectionName === "General Aptitude"
                    ? "border-[#1F4E79] bg-[#1F4E79] text-white"
                    : "border-[#D1D5DB] bg-white text-[#17365D] hover:bg-[#f0f7fc]"
                }`}
              >
                General Aptitude ({gaQuestions.length})
              </button>
              <button
                type="button"
                onClick={() => goToQuestion(gaQuestions.length + 1)}
                className={`rounded-t-[2px] border border-b-0 px-3 py-1.5 text-xs font-bold transition-colors ${
                  currentQuestion.sectionName === "Technical Section"
                    ? "border-[#1F4E79] bg-[#1F4E79] text-white"
                    : "border-[#D1D5DB] bg-white text-[#17365D] hover:bg-[#f0f7fc]"
                }`}
              >
                Technical Section — {test.paperCode} ({techQuestions.length})
              </button>
            </div>
            <div className="hidden pb-1 text-[11px] font-medium text-[#666666] sm:block">
              {syncState === "saving"
                ? "Saving..."
                : syncState === "offline"
                  ? "Saved locally (offline)"
                  : syncState === "saved"
                    ? "Auto-saved"
                    : "Auto-save active"}
            </div>
          </div>

          {/* B. Examination Information Bar */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#D1D5DB] bg-[#F3F4F6] px-4 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-bold text-[#17365D]">
                Question No. {currentQuestion.questionNumber}
              </span>
              <span className="rounded-[2px] bg-[#17365D] px-2 py-0.5 text-[11px] font-bold text-white">
                {currentQuestion.questionType}
              </span>
              <span className="text-[#555555]">{currentQuestion.sectionName}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-semibold">
              <span className="text-[#28A745]">
                Marks: +{currentQuestion.marks}
              </span>
              <span
                className={
                  currentQuestion.negativeMarks > 0 ? "text-[#E74C3C]" : "text-[#666666]"
                }
              >
                Negative Marks:{" "}
                {currentQuestion.negativeMarks > 0
                  ? `−${roundTo(currentQuestion.negativeMarks, 2)}`
                  : "0"}
              </span>
            </div>
          </div>

          {/* C. Main Scrollable Question Area */}
          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-8 cbt-scroll">
            <div className="max-w-4xl">
              <div className="mb-4 text-[15px] leading-relaxed text-[#222222] sm:text-base">
                <MathText text={currentQuestion.statement} />
              </div>

              {/* Embedded Diagrams / Circuit Schematics / Images */}
              {currentQuestion.images.length > 0 && (
                <div className="my-5 space-y-4">
                  {currentQuestion.images.map((img) => (
                    <figure
                      key={img.id}
                      className="inline-block max-w-full rounded-[2px] border border-[#D1D5DB] bg-white p-3"
                    >
                      {img.svgMarkup ? (
                        <div
                          className="overflow-x-auto"
                          dangerouslySetInnerHTML={{ __html: img.svgMarkup }}
                        />
                      ) : img.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={img.url}
                          alt={img.altText}
                          className="max-h-80 w-auto max-w-full object-contain"
                        />
                      ) : null}
                      {img.caption && (
                        <figcaption className="mt-2 text-center text-xs text-[#666666]">
                          {img.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              )}

              {/* Answer Input Interface */}
              <div className="mt-6">
                {currentQuestion.questionType === "MCQ" && (
                  <div className="space-y-2.5" role="radiogroup" aria-label="Multiple choice options">
                    {currentQuestion.options.map((opt) => {
                      const checked = currentResp.selectedOptions.includes(opt.label);
                      return (
                        <label
                          key={opt.id}
                          className={`flex cursor-pointer items-start gap-3 rounded-[2px] border px-4 py-3 text-sm transition-colors ${
                            checked
                              ? "border-[#1F4E79] bg-[#EAF2F8]"
                              : "border-[#D1D5DB] bg-white hover:bg-[#F9FAFB]"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`q-${currentQuestion.id}`}
                            checked={checked}
                            onChange={() => updateAnswerDraft({ selectedOptions: [opt.label] })}
                            className="mt-1 h-4 w-4 accent-[#17365D]"
                          />
                          <span className="font-bold text-[#17365D]">({opt.label})</span>
                          <span className="flex-1 text-[#222222]">
                            <MathText text={opt.content} />
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}

                {currentQuestion.questionType === "MSQ" && (
                  <div>
                    <div className="mb-2 text-xs font-semibold text-[#5B2C83]">
                      Note: Select ONE or MORE correct options. No negative marking.
                    </div>
                    <div className="space-y-2.5">
                      {currentQuestion.options.map((opt) => {
                        const checked = currentResp.selectedOptions.includes(opt.label);
                        return (
                          <label
                            key={opt.id}
                            className={`flex cursor-pointer items-start gap-3 rounded-[2px] border px-4 py-3 text-sm transition-colors ${
                              checked
                                ? "border-[#5B2C83] bg-[#F5EEF8]"
                                : "border-[#D1D5DB] bg-white hover:bg-[#F9FAFB]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {
                                const nextSet = new Set(currentResp.selectedOptions);
                                if (nextSet.has(opt.label)) nextSet.delete(opt.label);
                                else nextSet.add(opt.label);
                                updateAnswerDraft({ selectedOptions: [...nextSet].sort() });
                              }}
                              className="mt-1 h-4 w-4 accent-[#5B2C83]"
                            />
                            <span className="font-bold text-[#17365D]">({opt.label})</span>
                            <span className="flex-1 text-[#222222]">
                              <MathText text={opt.content} />
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {currentQuestion.questionType === "NAT" && (
                  <div className="max-w-sm rounded-[2px] border border-[#D1D5DB] bg-[#F9FAFB] p-4">
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#17365D]">
                      Enter Numerical Answer
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={currentResp.natResponse}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (/^-?\d*\.?\d*$/.test(v)) {
                          updateAnswerDraft({ natResponse: v });
                        }
                      }}
                      placeholder="e.g. 11.25 or -2"
                      className="w-full rounded-[2px] border-2 border-[#1F4E79] bg-white px-3 py-2 font-mono text-lg font-bold text-[#17365D] focus:outline-none"
                    />
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#666666]">
                      <span>No negative marking.</span>
                      <button
                        type="button"
                        onClick={() => setShowNatPad((v) => !v)}
                        className="font-semibold text-[#1F4E79] underline"
                      >
                        {showNatPad ? "Hide keypad" : "Virtual keypad"}
                      </button>
                    </div>
                    {showNatPad && (
                      <div className="mt-3 grid grid-cols-3 gap-1.5">
                        {["7", "8", "9", "4", "5", "6", "1", "2", "3", "-", "0", "."].map((key) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => {
                              const cur = currentResp.natResponse;
                              const next = key === "-" ? (cur.startsWith("-") ? cur.slice(1) : `-${cur}`) : `${cur}${key}`;
                              if (/^-?\d*\.?\d*$/.test(next)) {
                                updateAnswerDraft({ natResponse: next });
                              }
                            }}
                            className="h-9 rounded-[2px] border border-[#D1D5DB] bg-white font-mono text-sm font-bold hover:bg-[#EAF2F8]"
                          >
                            {key}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            updateAnswerDraft({
                              natResponse: currentResp.natResponse.slice(0, -1),
                            })
                          }
                          className="col-span-2 h-9 rounded-[2px] border border-[#D1D5DB] bg-[#FEF3C7] text-xs font-bold text-[#92400E]"
                        >
                          Backspace
                        </button>
                        <button
                          type="button"
                          onClick={() => updateAnswerDraft({ natResponse: "" })}
                          className="h-9 rounded-[2px] border border-[#D1D5DB] bg-[#FEE2E2] text-xs font-bold text-[#991B1B]"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* E. Fixed Bottom Action Navigation Bar */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#D1D5DB] bg-[#F3F4F6] px-3 py-2.5 sm:px-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleMarkForReviewAndNext}
                className="rounded-[2px] bg-[#8E44AD] px-3 py-2 text-xs font-bold text-white hover:bg-[#7d3c98] sm:px-4 sm:text-sm"
              >
                Mark for Review &amp; Next
              </button>
              <button
                type="button"
                onClick={handleClearResponse}
                className="rounded-[2px] bg-[#F39C12] px-3 py-2 text-xs font-bold text-white hover:bg-[#d68910] sm:px-4 sm:text-sm"
              >
                Clear Response
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToQuestion(Math.max(1, currentQuestion.questionNumber - 1))}
                disabled={currentQuestion.questionNumber === 1}
                className="inline-flex items-center gap-1 rounded-[2px] bg-[#5D6D7E] px-3 py-2 text-xs font-bold text-white hover:bg-[#4b5a69] disabled:opacity-50 sm:px-4 sm:text-sm"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <button
                type="button"
                onClick={handleSaveAndNext}
                className="inline-flex items-center gap-1 rounded-[2px] bg-[#28A745] px-4 py-2 text-xs font-bold text-white hover:bg-[#218838] sm:px-5 sm:text-sm"
              >
                Save &amp; Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* D. Fixed Right-Side Question Palette (Desktop) */}
        <aside className="hidden w-72 shrink-0 border-l border-[#D1D5DB] lg:block xl:w-80">
          {paletteContent}
        </aside>
      </div>

      {/* Mobile Palette Drawer */}
      {paletteDrawerOpen && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/40 lg:hidden">
          <div className="relative h-full w-80 max-w-[90vw] border-l border-[#D1D5DB] bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setPaletteDrawerOpen(false)}
              className="absolute top-2 right-2 z-10 rounded bg-white/90 p-1 text-[#17365D] shadow"
              aria-label="Close palette"
            >
              <X className="h-5 w-5" />
            </button>
            {paletteContent}
          </div>
        </div>
      )}

      {/* Persistent Offline Scientific Calculator */}
      <ScientificCalculator open={calcOpen} onClose={() => setCalcOpen(false)} />

      {/* Final Submission Confirmation Modal */}
      {submitModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm examination submission"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-[3px] border border-[#17365D] bg-white shadow-2xl">
            <div className="bg-[#17365D] px-5 py-3 text-white">
              <h2 className="text-base font-bold">Submit Examination Confirmation</h2>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-2 gap-2.5 text-center text-xs sm:grid-cols-3">
                <div className="rounded-[2px] border border-[#D1D5DB] bg-[#F3F4F6] p-3">
                  <div className="text-xl font-bold text-[#17365D]">{stats.total}</div>
                  <div className="mt-0.5 text-[#555555]">Total Questions</div>
                </div>
                <div className="rounded-[2px] border border-[#28A745] bg-[#EAF9EE] p-3">
                  <div className="text-xl font-bold text-[#28A745]">{stats.totalAnsweredForEval}</div>
                  <div className="mt-0.5 text-[#1e7e34]">Answered</div>
                </div>
                <div className="rounded-[2px] border border-[#E74C3C] bg-[#FDEDEC] p-3">
                  <div className="text-xl font-bold text-[#E74C3C]">{stats.notAnswered}</div>
                  <div className="mt-0.5 text-[#991B1B]">Not Answered</div>
                </div>
                <div className="rounded-[2px] border border-[#BDBDBD] bg-[#F3F4F6] p-3">
                  <div className="text-xl font-bold text-[#555555]">{stats.notVisited}</div>
                  <div className="mt-0.5 text-[#555555]">Not Visited</div>
                </div>
                <div className="rounded-[2px] border border-[#8E44AD] bg-[#F5EEF8] p-3 sm:col-span-2">
                  <div className="text-xl font-bold text-[#8E44AD]">{stats.totalMarked}</div>
                  <div className="mt-0.5 text-[#5B2C83]">Marked for Review (incl. answered)</div>
                </div>
              </div>

              <p className="mt-4 rounded-[2px] border border-[#F59E0B] bg-[#FEF3C7] p-3 text-sm font-medium text-[#92400E]">
                Are you sure you want to submit your examination? You will not be able to change your answers after submission.
              </p>

              <div className="mt-5 flex flex-col-reverse justify-end gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setSubmitModalOpen(false)}
                  className="rounded-[2px] border border-[#D1D5DB] bg-[#5D6D7E] px-4 py-2 text-sm font-bold text-white hover:bg-[#4b5a69]"
                >
                  Return to Examination
                </button>
                <button
                  type="button"
                  onClick={() => void executeSubmit(false)}
                  className="rounded-[2px] bg-[#D93025] px-5 py-2 text-sm font-bold text-white hover:bg-[#b7261d]"
                >
                  Yes, Submit Test
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Strict Fullscreen Entry Gate (if not yet fullscreen on mount) */}
      {!isFullscreen && !proctorModalMsg && !submitting && (
        <div
          className="fixed inset-0 z-[55] flex items-center justify-center bg-[#17365D]/95 p-4 text-center"
          role="dialog"
          aria-modal="true"
          aria-label="Enter Fullscreen to Continue Examination"
        >
          <div className="w-full max-w-md rounded-[3px] border border-white/25 bg-white p-6 shadow-2xl">
            <AlertTriangle className="mx-auto h-10 w-10 text-[#F39C12]" />
            <h2 className="mt-3 text-lg font-bold text-[#17365D]">
              Fullscreen Mode Required
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#555555]">
              This mock examination must be taken in <strong>fullscreen mode</strong> to avoid disturbances. Switching apps, tabs, or exiting fullscreen will trigger a warning. After <strong>3 warnings</strong>, your paper is automatically submitted.
            </p>
            <button
              type="button"
              onClick={() => void enterFullscreen()}
              className="mt-5 w-full rounded-[2px] bg-[#28A745] px-5 py-3 text-sm font-bold uppercase tracking-wide text-white hover:bg-[#218838]"
            >
              Enter Fullscreen &amp; Start Paper
            </button>
          </div>
        </div>
      )}

      {/* Proctoring Violation Warning Modal */}
      {proctorModalMsg && !submitting && (
        <div
          className="fixed inset-0 z-[58] flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen violation warning"
        >
          <div className="w-full max-w-md overflow-hidden rounded-[3px] border-2 border-[#D93025] bg-white shadow-2xl">
            <div className="bg-[#D93025] px-5 py-3 text-white">
              <div className="flex items-center gap-2 text-base font-bold">
                <AlertTriangle className="h-5 w-5" />
                Disturbance Warning ({proctorWarnings} / {MAX_WARNINGS})
              </div>
            </div>
            <div className="p-5">
              <p className="text-sm font-medium leading-relaxed text-[#222222]">
                {proctorModalMsg}
              </p>
              <div className="mt-4 flex justify-center gap-2">
                {Array.from({ length: MAX_WARNINGS }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-2.5 w-16 rounded-full ${
                      idx < proctorWarnings ? "bg-[#D93025]" : "bg-[#D1D5DB]"
                    }`}
                  />
                ))}
              </div>
              {proctorWarnings < MAX_WARNINGS ? (
                <button
                  type="button"
                  onClick={() => void enterFullscreen()}
                  className="mt-5 w-full rounded-[2px] bg-[#1F4E79] px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-white hover:bg-[#17365D]"
                >
                  Re-enter Fullscreen &amp; Resume
                </button>
              ) : (
                <div className="mt-4 text-center text-xs font-bold text-[#D93025]">
                  Auto-submitting your examination paper...
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Full-screen Submitting Overlay */}
      {submitting && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#17365D]/90 text-white">
          <Loader2 className="h-10 w-10 animate-spin" />
          <p className="mt-4 text-lg font-bold">Evaluating Your Examination...</p>
          <p className="mt-1 text-xs text-[#CFE2F3]">
            Computing official GATE marking, subject-wise analytics, and preparing PDF report.
          </p>
        </div>
      )}
    </div>
  );
}
