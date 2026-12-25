import { NextResponse } from "next/server";
import { getPublicTestMeta } from "@/lib/store";

export async function GET(
  _req: Request,
  context: { params: Promise<{ testId: string }> }
) {
  const { testId } = await context.params;
  const test = getPublicTestMeta(testId);
  if (!test) {
    return NextResponse.json({ error: "Mock test not found." }, { status: 404 });
  }
  return NextResponse.json({ test });
}
