import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getAdminTestDetail, upsertQuestionInTest } from "@/lib/store";

const OptionSchema = z.object({
  id: z.string().optional(),
  label: z.enum(["A", "B", "C", "D"]),
  content: z.string().min(1),
  displayOrder: z.number().int().min(1).max(4).optional(),
});

const ImageSchema = z.object({
  id: z.string().optional(),
  url: z.string().nullable().optional(),
  svgMarkup: z.string().nullable().optional(),
  caption: z.string().nullable().optional(),
  altText: z.string().default("Question diagram"),
});

const SingleQuestionSchema = z.object({
  id: z.string().optional(),
  questionNumber: z.number().int().min(1).max(65),
  sectionName: z.enum(["General Aptitude", "Technical Section"]),
  subjectId: z.string().min(1),
  subjectName: z.string().min(1),
  subjectCode: z.string().min(1),
  isGA: z.boolean().default(false),
  topicName: z.string().min(1).default("General"),
  questionType: z.enum(["MCQ", "MSQ", "NAT"]),
  marks: z.union([z.literal(1), z.literal(2)]),
  negativeMarks: z.number().min(0).max(2).default(0),
  partialMarking: z.boolean().default(false),
  statement: z.string().min(1),
  options: z.array(OptionSchema).default([]),
  images: z.array(ImageSchema).default([]),
  correctOptions: z.array(z.string()).default([]),
  natAnswer: z.number().nullable().optional(),
  natRangeMin: z.number().nullable().optional(),
  natRangeMax: z.number().nullable().optional(),
  natTolerance: z.number().nullable().optional(),
  natPrecision: z.number().int().min(0).max(6).default(2),
  explanation: z.string().default(""),
  solutionSteps: z.array(z.string()).default([]),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).default("MEDIUM"),
});

const BulkOrSingleSchema = z.union([
  z.object({ questions: z.array(SingleQuestionSchema).min(1) }),
  SingleQuestionSchema,
]);

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ testId: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { testId } = await context.params;
    const body = await req.json();
    const parsed = BulkOrSingleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid question payload.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const list = "questions" in parsed.data ? parsed.data.questions : [parsed.data];
    const savedCount = list.length;

    for (const item of list) {
      const normalizedOptions = item.options.map((o, idx) => ({
        id: o.id || `${testId}-q${item.questionNumber}-${o.label}`,
        label: o.label,
        content: o.content,
        displayOrder: o.displayOrder ?? idx + 1,
      }));
      const normalizedImages = item.images.map((im, idx) => ({
        id: im.id || `${testId}-q${item.questionNumber}-img-${idx + 1}`,
        url: im.url ?? null,
        svgMarkup: im.svgMarkup ?? null,
        caption: im.caption ?? null,
        altText: im.altText,
      }));

      upsertQuestionInTest(testId, item.questionNumber, item.sectionName, {
        id: item.id,
        subjectId: item.subjectId,
        subjectName: item.subjectName,
        subjectCode: item.subjectCode,
        isGA: item.isGA,
        topicName: item.topicName,
        questionType: item.questionType,
        marks: item.marks,
        negativeMarks: item.negativeMarks,
        partialMarking: item.partialMarking,
        statement: item.statement,
        options: normalizedOptions,
        images: normalizedImages,
        correctOptions: item.correctOptions,
        natAnswer: item.natAnswer ?? null,
        natRangeMin: item.natRangeMin ?? null,
        natRangeMax: item.natRangeMax ?? null,
        natTolerance: item.natTolerance ?? null,
        natPrecision: item.natPrecision,
        explanation: item.explanation,
        solutionSteps: item.solutionSteps,
        difficulty: item.difficulty,
      });
    }

    const detail = getAdminTestDetail(testId);
    return NextResponse.json({ ok: true, savedCount, validation: detail?.validation });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save question(s)." },
      { status: 400 }
    );
  }
}
