import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { createMockTestDraft, listAllTestsForAdmin } from "@/lib/store";

const CreateTestSchema = z.object({
  paperCode: z.enum(["DA", "EC"]),
  title: z.string().min(4),
  code: z.string().min(3),
  examYear: z.number().int().min(2020).max(2035),
  description: z.string().min(4),
  durationMinutes: z.number().int().min(60).max(240).optional(),
  cloneFromTestId: z.string().optional(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const tests = listAllTestsForAdmin();
  return NextResponse.json({ tests });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = CreateTestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid mock test fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const test = createMockTestDraft(parsed.data);
    return NextResponse.json({ test }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create mock test." },
      { status: 400 }
    );
  }
}
