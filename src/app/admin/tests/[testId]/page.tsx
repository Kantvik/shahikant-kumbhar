import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AdminTestEditorClient } from "@/components/AdminTestEditorClient";

export const dynamic = "force-dynamic";

export default async function AdminTestEditorPage(context: {
  params: Promise<{ testId: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin");

  const { testId } = await context.params;
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <AdminTestEditorClient testId={testId} />
      </main>
      <SiteFooter />
    </>
  );
}
