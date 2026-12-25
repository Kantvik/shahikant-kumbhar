import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAttempt } from "@/lib/store";

const StartSchema = z.object({
  testId: z.string().min(1),
  anonymousId: z.string().min(1).default("guest"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = StartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request payload.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const attempt = createAttempt(parsed.data.testId, parsed.data.anonymousId);
    return NextResponse.json({ attempt }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to start examination." },
      { status: 400 }
    );
  }
}
