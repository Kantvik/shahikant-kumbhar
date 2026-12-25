import { listPublishedTests } from "@/lib/store";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const daTests = listPublishedTests("DA");
  const ecTests = listPublishedTests("EC");

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <HomeClient daTests={daTests} ecTests={ecTests} />
      </main>
      <SiteFooter />
    </>
  );
}
