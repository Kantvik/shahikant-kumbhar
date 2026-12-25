import { NextRequest, NextResponse } from "next/server";
import { listPublishedTests } from "@/lib/store";
import type { PaperCode } from "@/lib/types";

export async function GET(req: NextRequest) {
  const paper = req.nextUrl.searchParams.get("paper")?.toUpperCase();
  const paperCode: PaperCode | undefined =
    paper === "DA" || paper === "EC" ? paper : undefined;
  const tests = listPublishedTests(paperCode);
  return NextResponse.json({ tests });
}
