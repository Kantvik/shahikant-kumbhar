import type { AdminValidationReport, StoredMockTest, StoredQuestion } from "./types";

export function validateFullLengthTest(
  test: StoredMockTest,
  questionsById: Map<string, StoredQuestion>
): AdminValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  let gaQuestions = 0;
  let gaMarks = 0;
  let techQuestions = 0;
  let techMarks = 0;
  let missingCount = 0;

  for (const ref of test.questionIds) {
    const q = questionsById.get(ref.questionId);
    if (!q) {
      missingCount += 1;
      continue;
    }

    if (ref.sectionName === "General Aptitude") {
      gaQuestions += 1;
      gaMarks += q.marks;
    } else {
      techQuestions += 1;
      techMarks += q.marks;
    }

    if (!q.statement.trim()) {
      errors.push(`Question #${ref.questionNumber} has an empty statement.`);
    }
    if ((q.questionType === "MCQ" || q.questionType === "MSQ") && q.options.length < 2) {
      errors.push(`Question #${ref.questionNumber} (${q.questionType}) must have at least 2 options.`);
    }
    if (q.questionType === "MCQ" && q.correctOptions.length !== 1) {
      errors.push(`Question #${ref.questionNumber} (MCQ) must have exactly 1 correct option.`);
    }
    if (q.questionType === "MSQ" && q.correctOptions.length < 1) {
      errors.push(`Question #${ref.questionNumber} (MSQ) must have at least 1 correct option.`);
    }
    if (
      q.questionType === "NAT" &&
      (q.natAnswer === null || q.natAnswer === undefined) &&
      (q.natRangeMin === null || q.natRangeMin === undefined || q.natRangeMax === null || q.natRangeMax === undefined)
    ) {
      errors.push(`Question #${ref.questionNumber} (NAT) must define an answer or accepted range.`);
    }
    if (!q.explanation.trim()) {
      warnings.push(`Question #${ref.questionNumber} is missing a detailed explanation.`);
    }
  }

  if (missingCount > 0) {
    errors.push(`${missingCount} linked question(s) could not be found in the question bank.`);
  }

  const totalQuestions = gaQuestions + techQuestions;
  const totalMarks = gaMarks + techMarks;

  if (test.settings.enforceFullLengthRules) {
    if (totalQuestions !== 65) {
      errors.push(`Full-length GATE paper must have exactly 65 questions (found ${totalQuestions}).`);
    }
    if (Math.abs(totalMarks - 100) > 0.01) {
      errors.push(`Full-length GATE paper must total 100 marks (found ${totalMarks}).`);
    }
    if (gaQuestions !== 10 || Math.abs(gaMarks - 15) > 0.01) {
      errors.push(
        `General Aptitude must have 10 questions / 15 marks (found ${gaQuestions} questions / ${gaMarks} marks).`
      );
    }
    if (techQuestions !== 55 || Math.abs(techMarks - 85) > 0.01) {
      errors.push(
        `Technical Section must have 55 questions / 85 marks (found ${techQuestions} questions / ${techMarks} marks).`
      );
    }
    if (test.durationMinutes !== 180) {
      warnings.push(`Standard GATE duration is 180 minutes (configured: ${test.durationMinutes} min).`);
    }
  }

  return {
    valid: errors.length === 0,
    totalQuestions,
    totalMarks,
    gaQuestions,
    gaMarks,
    techQuestions,
    techMarks,
    errors,
    warnings,
  };
}
