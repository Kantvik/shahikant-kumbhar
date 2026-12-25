import { notFound, redirect } from "next/navigation";
import { getAttemptSessionPayload } from "@/lib/store";
import { CbtExamClient } from "@/components/CbtExamClient";

export const dynamic = "force-dynamic";

export default async function CbtAttemptPage(context: {
  params: Promise<{ testId: string; attemptId: string }>;
}) {
  const { testId, attemptId } = await context.params;
  const payload = getAttemptSessionPayload(attemptId);
  if (!payload) notFound();

  if (payload.attempt.status !== "IN_PROGRESS") {
    redirect(`/exam/${testId}/result/${attemptId}`);
  }

  return (
    <CbtExamClient
      initialAttempt={payload.attempt}
      test={payload.test}
      questions={payload.questions}
    />
  );
}
