import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HistoryClient } from "@/components/HistoryClient";

export default function HistoryPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <HistoryClient />
      </main>
      <SiteFooter />
    </>
  );
}
