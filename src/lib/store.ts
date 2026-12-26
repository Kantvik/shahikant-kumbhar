import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import { hashPassword, verifyPassword } from "./auth";
import { computeTestResult } from "./marking";
import { buildDaFullLengthQuestions } from "./seed-da";
import { buildEcFullLengthQuestions } from "./seed-ec";
import { buildGaExtraQuestions } from "./pool-ga-extra";
import { buildUniqueDaDayQuestions } from "./pool-da-extra";
import { buildUniqueEcDayQuestions } from "./pool-ec-extra";
import { ALL_SUBJECTS, type SubjectDef } from "./seed-subjects";
import { getTenDaySchedule, seededShuffle } from "./ten-day-schedule";
import { validateFullLengthTest } from "./validation";
import type {
  AdminValidationReport,
  AttemptDTO,
  MockTestSummaryDTO,
  PaperCode,
  PublicQuestionDTO,
  StoredMockTest,
  StoredQuestion,
  StudentResponseState,
  TestResultDTO,
  TestSettingDTO,
} from "./types";

interface AdminRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

interface StoreShape {
  version: number;
  admins: AdminRecord[];
  subjects: SubjectDef[];
  questions: StoredQuestion[];
  mockTests: StoredMockTest[];
  attempts: AttemptDTO[];
  results: TestResultDTO[];
}

const STORE_VERSION = 3; // bumped for unique non-repeating 10-day question banks
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = IS_SERVERLESS ? path.join(os.tmpdir(), "gate-cbt-data") : path.join(process.cwd(), ".data");
const STORE_FILE = path.join(DATA_DIR, "gate-cbt-store.json");

const DEFAULT_SETTINGS: TestSettingDTO = {
  mcq1Negative: 1 / 3,
  mcq2Negative: 2 / 3,
  msqNegative: 0,
  msqPartialMarking: false,
  natNegative: 0,
  allowScientificCalc: true,
  showDetailedSolutions: true,
  enforceFullLengthRules: true,
  warningIntervalsMin: [30, 15, 5, 1],
};

function makeTest(params: {
  id: string;
  paperCode: PaperCode;
  paperName: string;
  title: string;
  code: string;
  examYear: number;
  description: string;
  questions: StoredQuestion[];
  isPublished?: boolean;
}): StoredMockTest {
  const now = new Date().toISOString();
  const questionIds = params.questions.map((q, idx) => ({
    questionNumber: idx + 1,
    sectionName: (idx < 10 ? "General Aptitude" : "Technical Section") as
      | "General Aptitude"
      | "Technical Section",
    questionId: q.id,
  }));

  const ga = params.questions.slice(0, 10);
  const tech = params.questions.slice(10);

  return {
    id: params.id,
    paperCode: params.paperCode,
    paperName: params.paperName,
    title: params.title,
    code: params.code,
    examYear: params.examYear,
    description: params.description,
    durationMinutes: 180,
    totalQuestions: params.questions.length,
    totalMarks: params.questions.reduce((s, q) => s + q.marks, 0),
    gaQuestions: ga.length,
    gaMarks: ga.reduce((s, q) => s + q.marks, 0),
    techQuestions: tech.length,
    techMarks: tech.reduce((s, q) => s + q.marks, 0),
    isPublished: params.isPublished ?? true,
    questionCount: params.questions.length,
    createdAt: now,
    updatedAt: now,
    settings: { ...DEFAULT_SETTINGS },
    questionIds,
  };
}

function buildSeedStore(): StoreShape {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@gatecbt.local").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe@GATE2026";

  const daBase = buildDaFullLengthQuestions("da-base");
  const ecBase = buildEcFullLengthQuestions("ec-base");
  const daGaExtra = buildGaExtraQuestions("DA");
  const ecGaExtra = buildGaExtraQuestions("EC");

  const schedule = getTenDaySchedule("2026-12-25");
  const allQuestions: StoredQuestion[] = [];
  const allTests: StoredMockTest[] = [];

  const rekey = (qs: StoredQuestion[], prefix: string): StoredQuestion[] =>
    qs.map((q, idx) => {
      const id = `${prefix}-q${String(idx + 1).padStart(2, "0")}`;
      return {
        ...q,
        id,
        options: q.options.map((o) => ({ ...o, id: `${id}-${o.label}` })),
        images: q.images.map((im, i) => ({ ...im, id: `${id}-img-${i + 1}` })),
      };
    });

  const pickGaSlice = (
    baseGa: StoredQuestion[],
    extra: { oneMark: StoredQuestion[]; twoMark: StoredQuestion[] },
    dayNumber: number,
    seed: number
  ): StoredQuestion[] => {
    const pool1 = [...baseGa.slice(0, 5), ...extra.oneMark];
    const pool2 = [...baseGa.slice(5, 10), ...extra.twoMark];
    const start1 = ((dayNumber - 1) * 3) % pool1.length;
    const start2 = ((dayNumber - 1) * 3) % pool2.length;
    const picked1: StoredQuestion[] = [];
    const picked2: StoredQuestion[] = [];
    for (let i = 0; i < 5; i++) {
      picked1.push(pool1[(start1 + i) % pool1.length]);
      picked2.push(pool2[(start2 + i) % pool2.length]);
    }
    return [...seededShuffle(picked1, seed + 1), ...seededShuffle(picked2, seed + 2)];
  };

  for (const day of schedule) {
    const dayStr = String(day.dayNumber).padStart(2, "0");

    // GATE DA Daily Full-Length Paper (Day 01 = flagship handcrafted; Days 02–10 = unique textbook/PYQ sets)
    const daQsRaw =
      day.dayNumber === 1
        ? daBase
        : (() => {
            const unique = buildUniqueDaDayQuestions(day.dayNumber);
            const ga = pickGaSlice(daBase.slice(0, 10), daGaExtra, day.dayNumber, day.seed + 11);
            return [
              ...ga,
              ...seededShuffle(unique.oneMark, day.seed + 13),
              ...seededShuffle(unique.twoMark, day.seed + 17),
            ];
          })();
    const daQs = rekey(daQsRaw, `da-day${dayStr}`);
    allQuestions.push(...daQs);
    allTests.push(
      makeTest({
        id: `gate-da-day-${dayStr}`,
        paperCode: "DA",
        paperName: "Data Science and Artificial Intelligence",
        title: `Day ${dayStr} (${day.dateLabel}) — GATE DA Full-Length Mock Test`,
        code: `DA-D${dayStr}-${day.dateIso.replace(/-/g, "")}`,
        examYear: 2026,
        description:
          day.dayNumber === 1
            ? `Flagship full-length 3-hour GATE DA paper with BST & A* diagrams (${day.dateLabel}). Strict fullscreen proctoring enabled.`
            : `Unique Set #${dayStr} — Moderate-difficulty GATE DA + overlapping CS/MA/ST textbook & PYQ-style questions (${day.dateLabel}). Strict fullscreen proctoring enabled.`,
        questions: daQs,
      })
    );

    // GATE EC Daily Full-Length Paper (Day 01 = flagship handcrafted; Days 02–10 = unique textbook/PYQ sets)
    const ecQsRaw =
      day.dayNumber === 1
        ? ecBase
        : (() => {
            const unique = buildUniqueEcDayQuestions(day.dayNumber);
            const ga = pickGaSlice(ecBase.slice(0, 10), ecGaExtra, day.dayNumber, day.seed + 21);
            return [
              ...ga,
              ...seededShuffle(unique.oneMark, day.seed + 23),
              ...seededShuffle(unique.twoMark, day.seed + 27),
            ];
          })();
    const ecQs = rekey(ecQsRaw, `ec-day${dayStr}`);
    allQuestions.push(...ecQs);
    allTests.push(
      makeTest({
        id: `gate-ec-day-${dayStr}`,
        paperCode: "EC",
        paperName: "Electronics and Communication Engineering",
        title: `Day ${dayStr} (${day.dateLabel}) — GATE EC Full-Length Mock Test`,
        code: `EC-D${dayStr}-${day.dateIso.replace(/-/g, "")}`,
        examYear: 2026,
        description:
          day.dayNumber === 1
            ? `Flagship full-length 3-hour GATE EC paper with NMOS, RLC & control diagrams (${day.dateLabel}). Strict fullscreen proctoring enabled.`
            : `Unique Set #${dayStr} — Moderate-difficulty GATE EC + overlapping EE/IN/MA textbook & PYQ-style questions (${day.dateLabel}). Strict fullscreen proctoring enabled.`,
        questions: ecQs,
      })
    );
  }

  return {
    version: STORE_VERSION,
    admins: [
      {
        id: "admin-root",
        email: adminEmail,
        name: "GATE CBT Administrator",
        passwordHash: hashPassword(adminPassword),
        role: "ADMIN",
        isActive: true,
        createdAt: new Date().toISOString(),
      },
    ],
    subjects: ALL_SUBJECTS,
    questions: allQuestions,
    mockTests: allTests,
    attempts: [],
    results: [],
  };
}

let cachedStore: StoreShape | null = null;

function ensureStore(): StoreShape {
  if (cachedStore && cachedStore.version === STORE_VERSION) return cachedStore;

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, "utf8");
      const parsed = JSON.parse(raw) as StoreShape;
      if (parsed.version === STORE_VERSION) {
        cachedStore = parsed;
        return cachedStore;
      }
    }
  } catch {
    // Fall through to fresh in-memory seed
  }

  const seeded = buildSeedStore();
  cachedStore = seeded;
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STORE_FILE, JSON.stringify(seeded), "utf8");
  } catch {
    // Ignore write failure on strictly read-only environments
  }
  return seeded;
}

function persistStore(store: StoreShape): void {
  cachedStore = store;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = `${STORE_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(store), "utf8");
    fs.renameSync(tmpFile, STORE_FILE);
  } catch {
    // Keep in-memory on read-only serverless fs
  }
}

function toSummary(t: StoredMockTest): MockTestSummaryDTO {
  const { questionIds, ...rest } = t;
  return { ...rest, questionCount: questionIds.length };
}

function toPublicQuestion(
  q: StoredQuestion,
  questionNumber: number,
  sectionName: "General Aptitude" | "Technical Section"
): PublicQuestionDTO {
  return {
    id: q.id,
    questionNumber,
    sectionName,
    subjectId: q.subjectId,
    subjectName: q.subjectName,
    subjectCode: q.subjectCode,
    topicName: q.topicName,
    questionType: q.questionType,
    marks: q.marks,
    negativeMarks: q.negativeMarks,
    natPrecision: q.natPrecision,
    statement: q.statement,
    options: q.options.map((o) => ({ ...o })),
    images: q.images.map((img) => ({ ...img })),
  };
}

// =========================================================
// PUBLIC STUDENT QUERIES (never leak answers/explanations!)
// =========================================================

export function listPublishedTests(paperCode?: PaperCode): MockTestSummaryDTO[] {
  const store = ensureStore();
  return store.mockTests
    .filter((t) => t.isPublished && (!paperCode || t.paperCode === paperCode))
    .map(toSummary)
    .sort((a, b) => a.code.localeCompare(b.code));
}

export function getPublicTestMeta(testId: string): MockTestSummaryDTO | null {
  const store = ensureStore();
  const test = store.mockTests.find((t) => t.id === testId && t.isPublished);
  return test ? toSummary(test) : null;
}

export function listSubjectsByPaper(paperCode: PaperCode): SubjectDef[] {
  const store = ensureStore();
  return store.subjects
    .filter((s) => s.paperCode === paperCode)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

// =========================================================
// ATTEMPT LIFECYCLE
// =========================================================

export function createAttempt(testId: string, anonymousId: string): AttemptDTO {
  const store = ensureStore();
  const test = store.mockTests.find((t) => t.id === testId && t.isPublished);
  if (!test) {
    throw new Error("Published mock examination not found.");
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + test.durationMinutes * 60 * 1000);
  // Encode testId inside attemptId so Vercel serverless cold-starts can always reconstruct safely
  const id = `att--${test.id}--${now.getTime().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;

  const responses: Record<number, StudentResponseState> = {};
  for (const ref of test.questionIds) {
    responses[ref.questionNumber] = {
      questionId: ref.questionId,
      questionNumber: ref.questionNumber,
      selectedOptions: [],
      natResponse: "",
      paletteStatus: ref.questionNumber === 1 ? "NOT_ANSWERED" : "NOT_VISITED",
      timeSpentSec: 0,
      visitCount: ref.questionNumber === 1 ? 1 : 0,
      updatedAt: now.toISOString(),
    };
  }

  const attempt: AttemptDTO = {
    id,
    anonymousId,
    testId: test.id,
    testTitle: test.title,
    testCode: test.code,
    paperCode: test.paperCode,
    paperName: test.paperName,
    examYear: test.examYear,
    status: "IN_PROGRESS",
    startedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    submittedAt: null,
    durationMinutes: test.durationMinutes,
    timeConsumedSec: 0,
    currentQuestion: 1,
    responses,
  };

  store.attempts.push(attempt);
  persistStore(store);
  return attempt;
}

function reconstructAttemptIfNeeded(attemptId: string, store: StoreShape): AttemptDTO | null {
  const existing = store.attempts.find((a) => a.id === attemptId);
  if (existing) return existing;

  // Serverless cold-start recovery from encoded attemptId
  const parts = attemptId.split("--");
  if (parts.length < 3 || parts[0] !== "att") return null;
  const testId = parts[1];
  const test = store.mockTests.find((t) => t.id === testId && t.isPublished);
  if (!test) return null;

  const now = new Date();
  const expiresAt = new Date(now.getTime() + test.durationMinutes * 60 * 1000);
  const responses: Record<number, StudentResponseState> = {};
  for (const ref of test.questionIds) {
    responses[ref.questionNumber] = {
      questionId: ref.questionId,
      questionNumber: ref.questionNumber,
      selectedOptions: [],
      natResponse: "",
      paletteStatus: ref.questionNumber === 1 ? "NOT_ANSWERED" : "NOT_VISITED",
      timeSpentSec: 0,
      visitCount: ref.questionNumber === 1 ? 1 : 0,
      updatedAt: now.toISOString(),
    };
  }

  const recovered: AttemptDTO = {
    id: attemptId,
    anonymousId: "guest",
    testId: test.id,
    testTitle: test.title,
    testCode: test.code,
    paperCode: test.paperCode,
    paperName: test.paperName,
    examYear: test.examYear,
    status: "IN_PROGRESS",
    startedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    submittedAt: null,
    durationMinutes: test.durationMinutes,
    timeConsumedSec: 0,
    currentQuestion: 1,
    responses,
  };
  store.attempts.push(recovered);
  persistStore(store);
  return recovered;
}

export function getAttemptSessionPayload(attemptId: string): {
  attempt: AttemptDTO;
  test: MockTestSummaryDTO;
  questions: PublicQuestionDTO[];
} | null {
  const store = ensureStore();
  const attempt = reconstructAttemptIfNeeded(attemptId, store);
  if (!attempt) return null;
  const test = store.mockTests.find((t) => t.id === attempt.testId);
  if (!test) return null;

  const qMap = new Map(store.questions.map((q) => [q.id, q]));
  const publicQuestions: PublicQuestionDTO[] = [];
  for (const ref of [...test.questionIds].sort((a, b) => a.questionNumber - b.questionNumber)) {
    const q = qMap.get(ref.questionId);
    if (q) {
      publicQuestions.push(toPublicQuestion(q, ref.questionNumber, ref.sectionName));
    }
  }

  return {
    attempt,
    test: toSummary(test),
    questions: publicQuestions,
  };
}

export function saveAttemptResponses(params: {
  attemptId: string;
  currentQuestion?: number;
  timeConsumedSec?: number;
  responses: Record<number, Partial<StudentResponseState>>;
}): AttemptDTO {
  const store = ensureStore();
  const attempt = reconstructAttemptIfNeeded(params.attemptId, store);
  if (!attempt) throw new Error("Attempt not found.");
  const idx = store.attempts.findIndex((a) => a.id === attempt.id);
  if (attempt.status !== "IN_PROGRESS") {
    return attempt;
  }

  const now = new Date().toISOString();
  if (typeof params.currentQuestion === "number" && params.currentQuestion >= 1) {
    attempt.currentQuestion = params.currentQuestion;
  }
  if (typeof params.timeConsumedSec === "number" && params.timeConsumedSec >= 0) {
    attempt.timeConsumedSec = Math.max(attempt.timeConsumedSec, Math.floor(params.timeConsumedSec));
  }

  for (const [key, patch] of Object.entries(params.responses)) {
    const qNum = Number(key);
    const existing = attempt.responses[qNum];
    if (!existing) continue;
    attempt.responses[qNum] = {
      ...existing,
      ...patch,
      questionId: existing.questionId,
      questionNumber: existing.questionNumber,
      updatedAt: now,
    };
  }

  if (idx >= 0) store.attempts[idx] = attempt;
  persistStore(store);
  return attempt;
}

export function submitAttempt(params: {
  attemptId: string;
  autoSubmit?: boolean;
  timeConsumedSec?: number;
  finalResponses?: Record<number, Partial<StudentResponseState>>;
}): TestResultDTO {
  const store = ensureStore();
  const attempt = reconstructAttemptIfNeeded(params.attemptId, store);
  if (!attempt) throw new Error("Attempt not found.");
  const idx = store.attempts.findIndex((a) => a.id === attempt.id);

  // Duplicate submission protection
  const existingResult = store.results.find((r) => r.attemptId === attempt.id);
  if (attempt.status !== "IN_PROGRESS" && existingResult) {
    return existingResult;
  }

  if (params.finalResponses) {
    const nowIso = new Date().toISOString();
    for (const [key, patch] of Object.entries(params.finalResponses)) {
      const qNum = Number(key);
      const existing = attempt.responses[qNum];
      if (!existing) continue;
      attempt.responses[qNum] = {
        ...existing,
        ...patch,
        questionId: existing.questionId,
        questionNumber: existing.questionNumber,
        updatedAt: nowIso,
      };
    }
  }

  const test = store.mockTests.find((t) => t.id === attempt.testId);
  if (!test) throw new Error("Associated mock test not found.");

  const submittedAt = new Date();
  const elapsedServer = Math.max(
    0,
    Math.floor((submittedAt.getTime() - new Date(attempt.startedAt).getTime()) / 1000)
  );
  const maxAllowed = test.durationMinutes * 60;
  const effectiveElapsed = Math.min(
    maxAllowed,
    Math.max(params.timeConsumedSec ?? 0, attempt.timeConsumedSec, elapsedServer)
  );

  attempt.status = params.autoSubmit ? "AUTO_SUBMITTED" : "SUBMITTED";
  attempt.submittedAt = submittedAt.toISOString();
  attempt.timeConsumedSec = effectiveElapsed;

  const qMap = new Map(store.questions.map((q) => [q.id, q]));
  const result = computeTestResult({
    attemptId: attempt.id,
    status: attempt.status,
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
    timeConsumedSec: effectiveElapsed,
    test,
    questionsById: qMap,
    responsesByNumber: attempt.responses,
  });

  if (idx >= 0) store.attempts[idx] = attempt;
  store.results = store.results.filter((r) => r.attemptId !== attempt.id);
  store.results.push(result);
  persistStore(store);
  return result;
}

export function getTestResult(attemptId: string): TestResultDTO | null {
  const store = ensureStore();
  return store.results.find((r) => r.attemptId === attemptId) ?? null;
}

// =========================================================
// ADMIN AUTH & MANAGEMENT
// =========================================================

export function authenticateAdmin(email: string, password: string): AdminRecord | null {
  const store = ensureStore();
  const admin = store.admins.find(
    (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.isActive
  );
  if (!admin) return null;
  if (!verifyPassword(password, admin.passwordHash)) return null;
  return admin;
}

export function listAllTestsForAdmin(): Array<
  MockTestSummaryDTO & { validation: AdminValidationReport }
> {
  const store = ensureStore();
  const qMap = new Map(store.questions.map((q) => [q.id, q]));
  return store.mockTests
    .map((t) => ({
      ...toSummary(t),
      validation: validateFullLengthTest(t, qMap),
    }))
    .sort((a, b) => a.code.localeCompare(b.code));
}

export function getAdminTestDetail(testId: string): {
  test: StoredMockTest;
  questions: Array<{
    questionNumber: number;
    sectionName: "General Aptitude" | "Technical Section";
    question: StoredQuestion;
  }>;
  validation: AdminValidationReport;
} | null {
  const store = ensureStore();
  const test = store.mockTests.find((t) => t.id === testId);
  if (!test) return null;
  const qMap = new Map(store.questions.map((q) => [q.id, q]));
  const questions = [...test.questionIds]
    .sort((a, b) => a.questionNumber - b.questionNumber)
    .map((ref) => {
      const q = qMap.get(ref.questionId);
      return q ? { ...ref, question: q } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return {
    test,
    questions,
    validation: validateFullLengthTest(test, qMap),
  };
}

export function createMockTestDraft(input: {
  paperCode: PaperCode;
  title: string;
  code: string;
  examYear: number;
  description: string;
  durationMinutes?: number;
  cloneFromTestId?: string;
}): StoredMockTest {
  const store = ensureStore();
  const paperName =
    input.paperCode === "DA"
      ? "Data Science and Artificial Intelligence"
      : "Electronics and Communication Engineering";

  if (store.mockTests.some((t) => t.code.toLowerCase() === input.code.trim().toLowerCase())) {
    throw new Error(`A mock test with code "${input.code}" already exists.`);
  }

  const now = new Date().toISOString();
  const newId = `gate-${input.paperCode.toLowerCase()}-${Date.now().toString(36)}`;
  const questionIds: StoredMockTest["questionIds"] = [];

  if (input.cloneFromTestId) {
    const source = store.mockTests.find((t) => t.id === input.cloneFromTestId);
    if (source) {
      const qMap = new Map(store.questions.map((q) => [q.id, q]));
      for (const ref of source.questionIds) {
        const orig = qMap.get(ref.questionId);
        if (!orig) continue;
        const clonedQ: StoredQuestion = {
          ...orig,
          id: `${newId}-q${String(ref.questionNumber).padStart(2, "0")}`,
          options: orig.options.map((o) => ({
            ...o,
            id: `${newId}-q${String(ref.questionNumber).padStart(2, "0")}-${o.label}`,
          })),
          images: orig.images.map((im) => ({ ...im, id: `${newId}-${im.id}` })),
        };
        store.questions.push(clonedQ);
        questionIds.push({
          questionNumber: ref.questionNumber,
          sectionName: ref.sectionName,
          questionId: clonedQ.id,
        });
      }
    }
  }

  const totalMarks = questionIds.reduce((sum, ref) => {
    const q = store.questions.find((item) => item.id === ref.questionId);
    return sum + (q?.marks ?? 0);
  }, 0);

  const test: StoredMockTest = {
    id: newId,
    paperCode: input.paperCode,
    paperName,
    title: input.title.trim(),
    code: input.code.trim().toUpperCase(),
    examYear: input.examYear,
    description: input.description.trim(),
    durationMinutes: input.durationMinutes ?? 180,
    totalQuestions: questionIds.length,
    totalMarks,
    gaQuestions: questionIds.filter((q) => q.sectionName === "General Aptitude").length,
    gaMarks: questionIds
      .filter((q) => q.sectionName === "General Aptitude")
      .reduce((s, ref) => s + (store.questions.find((q) => q.id === ref.questionId)?.marks ?? 0), 0),
    techQuestions: questionIds.filter((q) => q.sectionName === "Technical Section").length,
    techMarks: questionIds
      .filter((q) => q.sectionName === "Technical Section")
      .reduce((s, ref) => s + (store.questions.find((q) => q.id === ref.questionId)?.marks ?? 0), 0),
    isPublished: false,
    questionCount: questionIds.length,
    createdAt: now,
    updatedAt: now,
    settings: { ...DEFAULT_SETTINGS },
    questionIds,
  };

  store.mockTests.push(test);
  persistStore(store);
  return test;
}

export function updateMockTest(
  testId: string,
  patch: Partial<
    Pick<
      StoredMockTest,
      "title" | "description" | "examYear" | "durationMinutes" | "isPublished" | "settings"
    >
  >
): { test: StoredMockTest; validation: AdminValidationReport } {
  const store = ensureStore();
  const idx = store.mockTests.findIndex((t) => t.id === testId);
  if (idx === -1) throw new Error("Mock test not found.");

  const current = store.mockTests[idx];
  const updated: StoredMockTest = {
    ...current,
    ...patch,
    settings: patch.settings ? { ...current.settings, ...patch.settings } : current.settings,
    updatedAt: new Date().toISOString(),
  };

  const qMap = new Map(store.questions.map((q) => [q.id, q]));
  const validation = validateFullLengthTest(updated, qMap);

  if (patch.isPublished === true && !validation.valid) {
    throw new Error(
      `Cannot publish paper until full-length rules pass: ${validation.errors.join(" ")}`
    );
  }

  store.mockTests[idx] = updated;
  persistStore(store);
  return { test: updated, validation };
}

export function deleteMockTest(testId: string): void {
  const store = ensureStore();
  const target = store.mockTests.find((t) => t.id === testId);
  if (!target) throw new Error("Mock test not found.");
  store.mockTests = store.mockTests.filter((t) => t.id !== testId);
  persistStore(store);
}

export function upsertQuestionInTest(
  testId: string,
  questionNumber: number,
  sectionName: "General Aptitude" | "Technical Section",
  payload: Omit<StoredQuestion, "id" | "paperCode"> & { id?: string }
): StoredQuestion {
  const store = ensureStore();
  const test = store.mockTests.find((t) => t.id === testId);
  if (!test) throw new Error("Mock test not found.");

  const existingRef = test.questionIds.find((r) => r.questionNumber === questionNumber);
  const qId =
    payload.id ||
    existingRef?.questionId ||
    `${test.id}-q${String(questionNumber).padStart(2, "0")}-${crypto.randomBytes(2).toString("hex")}`;

  const saved: StoredQuestion = {
    ...payload,
    id: qId,
    paperCode: test.paperCode,
  };

  const qIdx = store.questions.findIndex((q) => q.id === qId);
  if (qIdx >= 0) store.questions[qIdx] = saved;
  else store.questions.push(saved);

  if (existingRef) {
    existingRef.questionId = qId;
    existingRef.sectionName = sectionName;
  } else {
    test.questionIds.push({ questionNumber, sectionName, questionId: qId });
  }

  const qMap = new Map(store.questions.map((q) => [q.id, q]));
  test.totalQuestions = test.questionIds.length;
  test.questionCount = test.questionIds.length;
  test.totalMarks = test.questionIds.reduce((s, r) => s + (qMap.get(r.questionId)?.marks ?? 0), 0);
  test.gaQuestions = test.questionIds.filter((r) => r.sectionName === "General Aptitude").length;
  test.gaMarks = test.questionIds
    .filter((r) => r.sectionName === "General Aptitude")
    .reduce((s, r) => s + (qMap.get(r.questionId)?.marks ?? 0), 0);
  test.techQuestions = test.questionIds.filter((r) => r.sectionName === "Technical Section").length;
  test.techMarks = test.questionIds
    .filter((r) => r.sectionName === "Technical Section")
    .reduce((s, r) => s + (qMap.get(r.questionId)?.marks ?? 0), 0);
  test.updatedAt = new Date().toISOString();

  persistStore(store);
  return saved;
}
