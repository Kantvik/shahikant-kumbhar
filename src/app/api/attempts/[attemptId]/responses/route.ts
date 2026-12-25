import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { saveAttemptResponses } from "@/lib/store";

const ResponsePatchSchema = z.object({
  selectedOptions: z.array(z.string()).optional(),
  natResponse: z.string().optional(),
  paletteStatus: z
    .enum([
      "NOT_VISITED",
      "NOT_ANSWERED",
      "ANSWERED",
      "MARKED_FOR_REVIEW",
      "ANSWERED_AND_MARKED_FOR_REVIEW",
    ])
    .optional(),
  timeSpentSec: z.number().min(0).optional(),
  visitCount: z.number().min(0).optional(),
});

const SaveBodySchema = z.object({
  currentQuestion: z.number().int().min(1).max(65).optional(),
  timeConsumedSec: z.number().min(0).optional(),
  responses: z.record(z.string(), ResponsePatchSchema),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    const { attemptId } = await context.params;
    const body = await req.json();
    const parsed = SaveBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid response payload." }, { status: 400 });
    }
    const numericMap: Record<number, z.infer<typeof ResponsePatchSchema>> = {};
    for (const [k, v] of Object.entries(parsed.data.responses)) {
      const n = Number(k);
      if (Number.isInteger(n) && n >= 1) numericMap[n] = v;
    }
    const attempt = saveAttemptResponses({
      attemptId,
      currentQuestion: parsed.data.currentQuestion,
      timeConsumedSec: parsed.data.timeConsumedSec,
      responses: numericMap,
    });
    return NextResponse.json({
      ok: true,
      status: attempt.status,
      savedAt: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save responses." },
      { status: 400 }
    );
  }
}
