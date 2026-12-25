import { NextResponse } from "next/server";
import { getTestResult } from "@/lib/store";

export async function GET(
  _req: Request,
  context: { params: Promise<{ attemptId: string }> }
) {
  const { attemptId } = await context.params;
  const result = getTestResult(attemptId);
  if (!result) {
    return NextResponse.json(
      { error: "Result not found. Please submit the examination first." },
      { status: 404 }
    );
  }
  return NextResponse.json({ result });
}
