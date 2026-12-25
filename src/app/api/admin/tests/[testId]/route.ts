import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { deleteMockTest, getAdminTestDetail, listSubjectsByPaper, updateMockTest } from "@/lib/store";

const PatchTestSchema = z.object({
  title: z.string().min(4).optional(),
  description: z.string().min(4).optional(),
  examYear: z.number().int().min(2020).max(2035).optional(),
  durationMinutes: z.number().int().min(60).max(240).optional(),
  isPublished: z.boolean().optional(),
  settings: z
    .object({
      mcq1Negative: z.number().min(0).max(2).optional(),
      mcq2Negative: z.number().min(0).max(2).optional(),
      msqNegative: z.number().min(0).max(2).optional(),
      msqPartialMarking: z.boolean().optional(),
      natNegative: z.number().min(0).max(2).optional(),
      allowScientificCalc: z.boolean().optional(),
      showDetailedSolutions: z.boolean().optional(),
      enforceFullLengthRules: z.boolean().optional(),
    })
    .optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ testId: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { testId } = await context.params;
  const detail = getAdminTestDetail(testId);
  if (!detail) return NextResponse.json({ error: "Mock test not found." }, { status: 404 });
  const subjects = listSubjectsByPaper(detail.test.paperCode);
  return NextResponse.json({ ...detail, subjects });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ testId: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { testId } = await context.params;
    const body = await req.json();
    const parsed = PatchTestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
    }
    const result = updateMockTest(testId, parsed.data as Parameters<typeof updateMockTest>[1]);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not update mock test." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ testId: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { testId } = await context.params;
    deleteMockTest(testId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not delete mock test." },
      { status: 400 }
    );
  }
}
