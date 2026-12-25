import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { submitAttempt } from "@/lib/store";

const SubmitSchema = z.object({
  autoSubmit: z.boolean().optional(),
  timeConsumedSec: z.number().min(0).optional(),
  finalResponses: z.record(z.string(), z.any()).optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    const { attemptId } = await context.params;
    const body = await req.json().catch(() => ({}));
    const parsed = SubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid submission request." }, { status: 400 });
    }

    const numericMap: Record<number, Record<string, unknown>> = {};
    if (parsed.data.finalResponses) {
      for (const [k, v] of Object.entries(parsed.data.finalResponses)) {
        const n = Number(k);
        if (Number.isInteger(n) && n >= 1 && v && typeof v === "object") {
          numericMap[n] = v as Record<string, unknown>;
        }
      }
    }

    const result = submitAttempt({
      attemptId,
      autoSubmit: parsed.data.autoSubmit,
      timeConsumedSec: parsed.data.timeConsumedSec,
      finalResponses: numericMap,
    });
    return NextResponse.json({ result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Submission failed." },
      { status: 400 }
    );
  }
}
