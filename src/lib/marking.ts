import { roundTo } from "./utils";
import type {
  EvaluatedQuestionItem,
  QuestionResultStatus,
  StoredMockTest,
  StoredQuestion,
  StudentResponseState,
  SubjectBreakdownItem,
  TestResultDTO,
  TimeAnalysisDTO,
} from "./types";

function parseNatValue(raw: string | undefined | null): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

export function evaluateQuestion(
  question: StoredQuestion,
  response: StudentResponseState | undefined,
  questionNumber: number,
  sectionName: "General Aptitude" | "Technical Section",
  test: StoredMockTest
): EvaluatedQuestionItem {
  const settings = test.settings;
  const selectedOptions = response?.selectedOptions
    ? [...response.selectedOptions].map((s) => s.toUpperCase()).sort()
    : [];
  const natRaw = response?.natResponse?.trim() ?? "";
  const timeSpentSec = response?.timeSpentSec ?? 0;

  let status: QuestionResultStatus = "UNATTEMPTED";
  let marksAwarded = 0;
  let negativeDeducted = 0;

  const negativeRule =
    question.questionType === "MCQ"
      ? question.marks === 1
        ? question.negativeMarks || settings.mcq1Negative
        : question.marks === 2
          ? question.negativeMarks || settings.mcq2Negative
          : question.negativeMarks
      : question.questionType === "MSQ"
        ? settings.msqNegative
        : settings.natNegative;

  if (question.questionType === "MCQ") {
    if (selectedOptions.length === 0) {
      status = "UNATTEMPTED";
    } else {
      const correctSorted = [...question.correctOptions].map((s) => s.toUpperCase()).sort();
      const isCorrect =
        selectedOptions.length === 1 &&
        correctSorted.length === 1 &&
        selectedOptions[0] === correctSorted[0];
      if (isCorrect) {
        status = "CORRECT";
        marksAwarded = question.marks;
      } else {
        status = "INCORRECT";
        negativeDeducted = negativeRule;
        marksAwarded = -negativeRule;
      }
    }
  } else if (question.questionType === "MSQ") {
    if (selectedOptions.length === 0) {
      status = "UNATTEMPTED";
    } else {
      const correctSet = new Set(question.correctOptions.map((s) => s.toUpperCase()));
      const selectedSet = new Set(selectedOptions);
      const exactMatch =
        correctSet.size === selectedSet.size &&
        [...correctSet].every((opt) => selectedSet.has(opt));

      if (exactMatch) {
        status = "CORRECT";
        marksAwarded = question.marks;
      } else if (
        (settings.msqPartialMarking || question.partialMarking) &&
        [...selectedSet].every((opt) => correctSet.has(opt)) &&
        selectedSet.size > 0
      ) {
        // Optional partial marking only when explicitly configured by paper rules
        status = "INCORRECT";
        const partial = roundTo((question.marks * selectedSet.size) / correctSet.size, 2);
        marksAwarded = partial;
      } else {
        status = "INCORRECT";
        negativeDeducted = negativeRule;
        marksAwarded = -negativeRule;
      }
    }
  } else if (question.questionType === "NAT") {
    const val = parseNatValue(natRaw);
    if (val === null) {
      status = "UNATTEMPTED";
    } else {
      let isCorrect = false;
      if (
        question.natRangeMin !== null &&
        question.natRangeMin !== undefined &&
        question.natRangeMax !== null &&
        question.natRangeMax !== undefined
      ) {
        isCorrect = val >= question.natRangeMin && val <= question.natRangeMax;
      } else if (question.natAnswer !== null && question.natAnswer !== undefined) {
        const tol = question.natTolerance ?? Math.pow(10, -Math.max(1, question.natPrecision)) * 5;
        isCorrect = Math.abs(val - question.natAnswer) <= tol;
      }

      if (isCorrect) {
        status = "CORRECT";
        marksAwarded = question.marks;
      } else {
        status = "INCORRECT";
        negativeDeducted = negativeRule;
        marksAwarded = -negativeRule;
      }
    }
  }

  return {
    questionId: question.id,
    questionNumber,
    sectionName,
    subjectId: question.subjectId,
    subjectName: question.subjectName,
    subjectCode: question.subjectCode,
    topicName: question.topicName,
    questionType: question.questionType,
    statement: question.statement,
    options: question.options,
    images: question.images,
    marksAvailable: question.marks,
    negativeMarkRule: roundTo(negativeRule, 4),
    studentOptions: selectedOptions,
    studentNatResponse: natRaw,
    correctOptions: question.correctOptions,
    natAnswer: question.natAnswer,
    natRangeMin: question.natRangeMin,
    natRangeMax: question.natRangeMax,
    natTolerance: question.natTolerance,
    natPrecision: question.natPrecision,
    status,
    marksAwarded: roundTo(marksAwarded, 4),
    negativeDeducted: roundTo(negativeDeducted, 4),
    timeSpentSec,
    explanation: question.explanation,
    solutionSteps: question.solutionSteps,
  };
}

export function computeTestResult(params: {
  attemptId: string;
  status: "SUBMITTED" | "AUTO_SUBMITTED";
  startedAt: string;
  submittedAt: string;
  timeConsumedSec: number;
  test: StoredMockTest;
  questionsById: Map<string, StoredQuestion>;
  responsesByNumber: Record<number, StudentResponseState>;
}): TestResultDTO {
  const {
    attemptId,
    status,
    startedAt,
    submittedAt,
    timeConsumedSec,
    test,
    questionsById,
    responsesByNumber,
  } = params;

  const evaluated: EvaluatedQuestionItem[] = [];
  const subjectMap = new Map<string, SubjectBreakdownItem>();

  let marksObtained = 0;
  let negativeMarks = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;
  let gaMarksObtained = 0;
  let gaMaxMarks = 0;
  let techMarksObtained = 0;
  let techMaxMarks = 0;
  let totalTimeQuestions = 0;

  const sortedRefs = [...test.questionIds].sort((a, b) => a.questionNumber - b.questionNumber);

  for (const ref of sortedRefs) {
    const q = questionsById.get(ref.questionId);
    if (!q) continue;
    const resp = responsesByNumber[ref.questionNumber];
    const item = evaluateQuestion(q, resp, ref.questionNumber, ref.sectionName, test);
    evaluated.push(item);

    marksObtained += item.marksAwarded;
    negativeMarks += item.negativeDeducted;
    totalTimeQuestions += item.timeSpentSec;

    if (item.status === "CORRECT") correctCount += 1;
    else if (item.status === "INCORRECT") incorrectCount += 1;
    else unattemptedCount += 1;

    if (item.sectionName === "General Aptitude") {
      gaMaxMarks += item.marksAvailable;
      gaMarksObtained += item.marksAwarded;
    } else {
      techMaxMarks += item.marksAvailable;
      techMarksObtained += item.marksAwarded;
    }

    const existing = subjectMap.get(item.subjectId) ?? {
      subjectId: item.subjectId,
      subjectName: item.subjectName,
      subjectCode: item.subjectCode,
      isGA: item.sectionName === "General Aptitude",
      totalQuestions: 0,
      attempted: 0,
      correct: 0,
      incorrect: 0,
      unattempted: 0,
      marksAvailable: 0,
      marksObtained: 0,
      negativeMarks: 0,
      accuracy: 0,
      timeSpentSec: 0,
    };

    existing.totalQuestions += 1;
    existing.marksAvailable += item.marksAvailable;
    existing.marksObtained += item.marksAwarded;
    existing.negativeMarks += item.negativeDeducted;
    existing.timeSpentSec += item.timeSpentSec;
    if (item.status === "CORRECT") {
      existing.correct += 1;
      existing.attempted += 1;
    } else if (item.status === "INCORRECT") {
      existing.incorrect += 1;
      existing.attempted += 1;
    } else {
      existing.unattempted += 1;
    }
    subjectMap.set(item.subjectId, existing);
  }

  const subjectBreakdown: SubjectBreakdownItem[] = [...subjectMap.values()].map((s) => ({
    ...s,
    marksObtained: roundTo(s.marksObtained, 2),
    negativeMarks: roundTo(s.negativeMarks, 2),
    accuracy: s.attempted > 0 ? roundTo((s.correct / s.attempted) * 100, 2) : 0,
  }));

  const attemptedCount = correctCount + incorrectCount;
  const totalQ = evaluated.length || test.totalQuestions;
  const effectiveTimeSec = Math.max(timeConsumedSec, totalTimeQuestions);

  // Time analysis
  const visitedWithTime = evaluated.filter((e) => e.timeSpentSec > 0);
  const sortedByTime = [...visitedWithTime].sort((a, b) => a.timeSpentSec - b.timeSpentSec);
  const avgPerQ = totalQ > 0 ? roundTo(effectiveTimeSec / totalQ, 1) : 0;
  const avgAttempted =
    attemptedCount > 0
      ? roundTo(
          evaluated
            .filter((e) => e.status !== "UNATTEMPTED")
            .reduce((sum, e) => sum + e.timeSpentSec, 0) / attemptedCount,
          1
        )
      : 0;

  const thresholdSec = Math.max(240, avgPerQ * 1.8);
  const excessiveTimeQuestions = evaluated
    .filter((e) => e.timeSpentSec > thresholdSec)
    .sort((a, b) => b.timeSpentSec - a.timeSpentSec)
    .slice(0, 12)
    .map((e) => ({
      questionNumber: e.questionNumber,
      subjectName: e.subjectName,
      questionType: e.questionType,
      timeSpentSec: e.timeSpentSec,
      status: e.status,
    }));

  const timeAnalysis: TimeAnalysisDTO = {
    totalTimeSec: effectiveTimeSec,
    averageTimePerQuestionSec: avgPerQ,
    averageTimeAttemptedSec: avgAttempted,
    fastestQuestion: sortedByTime[0]
      ? {
          questionNumber: sortedByTime[0].questionNumber,
          subjectName: sortedByTime[0].subjectName,
          timeSpentSec: sortedByTime[0].timeSpentSec,
        }
      : null,
    slowestQuestion: sortedByTime.length
      ? {
          questionNumber: sortedByTime[sortedByTime.length - 1].questionNumber,
          subjectName: sortedByTime[sortedByTime.length - 1].subjectName,
          timeSpentSec: sortedByTime[sortedByTime.length - 1].timeSpentSec,
        }
      : null,
    excessiveTimeQuestions,
    subjectTimeDistribution: subjectBreakdown.map((s) => ({
      subjectName: s.subjectName,
      subjectCode: s.subjectCode,
      timeSpentSec: s.timeSpentSec,
      percentage:
        totalTimeQuestions > 0 ? roundTo((s.timeSpentSec / totalTimeQuestions) * 100, 1) : 0,
    })),
  };

  const finalMarks = roundTo(marksObtained, 2);

  return {
    attemptId,
    testId: test.id,
    testTitle: test.title,
    testCode: test.code,
    paperCode: test.paperCode,
    paperName: test.paperName,
    examYear: test.examYear,
    status,
    startedAt,
    submittedAt,
    durationMinutes: test.durationMinutes,
    timeConsumedSec: effectiveTimeSec,
    totalQuestions: totalQ,
    totalMarks: test.totalMarks,
    marksObtained: finalMarks,
    negativeMarks: roundTo(negativeMarks, 2),
    correctCount,
    incorrectCount,
    unattemptedCount,
    attemptedCount,
    attemptPercentage: totalQ > 0 ? roundTo((attemptedCount / totalQ) * 100, 2) : 0,
    accuracy: attemptedCount > 0 ? roundTo((correctCount / attemptedCount) * 100, 2) : 0,
    percentage: test.totalMarks > 0 ? roundTo((finalMarks / test.totalMarks) * 100, 2) : 0,
    gaMarksObtained: roundTo(gaMarksObtained, 2),
    gaMaxMarks: roundTo(gaMaxMarks, 2),
    techMarksObtained: roundTo(techMarksObtained, 2),
    techMaxMarks: roundTo(techMaxMarks, 2),
    subjectBreakdown,
    questionBreakdown: evaluated,
    timeAnalysis,
    evaluatedAt: new Date().toISOString(),
  };
}
