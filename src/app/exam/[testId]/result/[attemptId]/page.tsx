import { getTestResult } from "@/lib/store";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ResultClient } from "@/components/ResultClient";

export const dynamic = "force-dynamic";

export default async function ResultPage(context: {
  params: Promise<{ testId: string; attemptId: string }>;
}) {
  const { attemptId } = await context.params;
  const serverResult = getTestResult(attemptId);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <ResultClient attemptId={attemptId} initialResult={serverResult} />
      </main>
      <SiteFooter />
    </>
  );
}
