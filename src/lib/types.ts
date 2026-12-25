export type PaperCode = "DA" | "EC";
export type QuestionType = "MCQ" | "MSQ" | "NAT";
export type AttemptStatus = "IN_PROGRESS" | "SUBMITTED" | "AUTO_SUBMITTED";
export type PaletteStatus =
  | "NOT_VISITED"
  | "NOT_ANSWERED"
  | "ANSWERED"
  | "MARKED_FOR_REVIEW"
  | "ANSWERED_AND_MARKED_FOR_REVIEW";

export interface QuestionOptionDTO {
  id: string;
  label: "A" | "B" | "C" | "D";
  content: string;
  displayOrder: number;
}

export interface QuestionImageDTO {
  id: string;
  url?: string | null;
  svgMarkup?: string | null;
  caption?: string | null;
  altText: string;
}

/** Question payload SAFE to send to students DURING an active exam (no answers/solutions!) */
export interface PublicQuestionDTO {
  id: string;
  questionNumber: number;
  sectionName: "General Aptitude" | "Technical Section";
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  topicName: string;
  questionType: QuestionType;
  marks: number;
  negativeMarks: number;
  natPrecision: number;
  statement: string;
  options: QuestionOptionDTO[];
  images: QuestionImageDTO[];
}

/** Full question entity stored server-side (admin + evaluation only) */
export interface StoredQuestion {
  id: string;
  paperCode: PaperCode;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  isGA: boolean;
  topicName: string;
  questionType: QuestionType;
  marks: number;
  negativeMarks: number;
  partialMarking: boolean;
  statement: string;
  options: QuestionOptionDTO[];
  images: QuestionImageDTO[];
  correctOptions: string[]; // e.g. ["A"] or ["A", "C"]
  natAnswer?: number | null;
  natRangeMin?: number | null;
  natRangeMax?: number | null;
  natTolerance?: number | null;
  natPrecision: number;
  explanation: string;
  solutionSteps: string[];
  difficulty: "EASY" | "MEDIUM" | "HARD";
}

export interface TestSettingDTO {
  mcq1Negative: number;
  mcq2Negative: number;
  msqNegative: number;
  msqPartialMarking: boolean;
  natNegative: number;
  allowScientificCalc: boolean;
  showDetailedSolutions: boolean;
  enforceFullLengthRules: boolean;
  warningIntervalsMin: number[];
}

export interface MockTestSummaryDTO {
  id: string;
  paperCode: PaperCode;
  paperName: string;
  title: string;
  code: string;
  examYear: number;
  description: string;
  durationMinutes: number;
  totalQuestions: number;
  totalMarks: number;
  gaQuestions: number;
  gaMarks: number;
  techQuestions: number;
  techMarks: number;
  isPublished: boolean;
  questionCount: number;
  createdAt: string;
  updatedAt: string;
  settings: TestSettingDTO;
}

export interface StoredMockTest extends MockTestSummaryDTO {
  questionIds: Array<{
    questionNumber: number;
    sectionName: "General Aptitude" | "Technical Section";
    questionId: string;
  }>;
}

export interface StudentResponseState {
  questionId: string;
  questionNumber: number;
  selectedOptions: string[];
  natResponse: string;
  paletteStatus: PaletteStatus;
  timeSpentSec: number;
  visitCount: number;
  updatedAt: string;
}

export interface AttemptDTO {
  id: string;
  anonymousId: string;
  testId: string;
  testTitle: string;
  testCode: string;
  paperCode: PaperCode;
  paperName: string;
  examYear: number;
  status: AttemptStatus;
  startedAt: string;
  expiresAt: string;
  submittedAt?: string | null;
  durationMinutes: number;
  timeConsumedSec: number;
  currentQuestion: number;
  responses: Record<number, StudentResponseState>;
}

export interface SubjectBreakdownItem {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  isGA: boolean;
  totalQuestions: number;
  attempted: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  marksAvailable: number;
  marksObtained: number;
  negativeMarks: number;
  accuracy: number;
  timeSpentSec: number;
}

export type QuestionResultStatus = "CORRECT" | "INCORRECT" | "UNATTEMPTED";

export interface EvaluatedQuestionItem {
  questionId: string;
  questionNumber: number;
  sectionName: "General Aptitude" | "Technical Section";
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  topicName: string;
  questionType: QuestionType;
  statement: string;
  options: QuestionOptionDTO[];
  images: QuestionImageDTO[];
  marksAvailable: number;
  negativeMarkRule: number;
  studentOptions: string[];
  studentNatResponse: string;
  correctOptions: string[];
  natAnswer?: number | null;
  natRangeMin?: number | null;
  natRangeMax?: number | null;
  natTolerance?: number | null;
  natPrecision: number;
  status: QuestionResultStatus;
  marksAwarded: number;
  negativeDeducted: number;
  timeSpentSec: number;
  explanation: string;
  solutionSteps: string[];
}

export interface TimeAnalysisDTO {
  totalTimeSec: number;
  averageTimePerQuestionSec: number;
  averageTimeAttemptedSec: number;
  fastestQuestion: { questionNumber: number; subjectName: string; timeSpentSec: number } | null;
  slowestQuestion: { questionNumber: number; subjectName: string; timeSpentSec: number } | null;
  excessiveTimeQuestions: Array<{
    questionNumber: number;
    subjectName: string;
    questionType: QuestionType;
    timeSpentSec: number;
    status: QuestionResultStatus;
  }>;
  subjectTimeDistribution: Array<{
    subjectName: string;
    subjectCode: string;
    timeSpentSec: number;
    percentage: number;
  }>;
}

export interface TestResultDTO {
  attemptId: string;
  testId: string;
  testTitle: string;
  testCode: string;
  paperCode: PaperCode;
  paperName: string;
  examYear: number;
  status: AttemptStatus;
  startedAt: string;
  submittedAt: string;
  durationMinutes: number;
  timeConsumedSec: number;
  totalQuestions: number;
  totalMarks: number;
  marksObtained: number;
  negativeMarks: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  attemptedCount: number;
  attemptPercentage: number;
  accuracy: number;
  percentage: number;
  gaMarksObtained: number;
  gaMaxMarks: number;
  techMarksObtained: number;
  techMaxMarks: number;
  subjectBreakdown: SubjectBreakdownItem[];
  questionBreakdown: EvaluatedQuestionItem[];
  timeAnalysis: TimeAnalysisDTO;
  evaluatedAt: string;
}

export interface AdminValidationReport {
  valid: boolean;
  totalQuestions: number;
  totalMarks: number;
  gaQuestions: number;
  gaMarks: number;
  techQuestions: number;
  techMarks: number;
  errors: string[];
  warnings: string[];
}

export interface LocalHistoryEntry {
  attemptId: string;
  testId: string;
  testTitle: string;
  testCode: string;
  paperCode: PaperCode;
  paperName: string;
  examYear: number;
  date: string;
  startedAt: string;
  submittedAt: string;
  durationMinutes: number;
  timeConsumedSec: number;
  totalMarks: number;
  marksObtained: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  accuracy: number;
  percentage: number;
  result: TestResultDTO;
}
