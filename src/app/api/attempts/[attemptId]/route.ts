import { NextResponse } from "next/server";
import { getAttemptSessionPayload } from "@/lib/store";

export async function GET(
  _req: Request,
  context: { params: Promise<{ attemptId: string }> }
) {
  const { attemptId } = await context.params;
  const payload = getAttemptSessionPayload(attemptId);
  if (!payload) {
    return NextResponse.json({ error: "Examination attempt not found." }, { status: 404 });
  }
  return NextResponse.json(payload);
}
