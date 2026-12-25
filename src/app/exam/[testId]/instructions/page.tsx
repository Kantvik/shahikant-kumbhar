import { notFound } from "next/navigation";
import { getPublicTestMeta } from "@/lib/store";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { InstructionsClient } from "@/components/InstructionsClient";

export const dynamic = "force-dynamic";

export default async function InstructionsPage(context: {
  params: Promise<{ testId: string }>;
}) {
  const { testId } = await context.params;
  const test = getPublicTestMeta(testId);
  if (!test) notFound();

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <InstructionsClient test={test} />
      </main>
      <SiteFooter />
    </>
  );
}
