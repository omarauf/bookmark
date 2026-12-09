import { Main } from "@/layout/main";
import { ScrapesContent } from "./scrapes-content";

export function ScrapesPage() {
  return (
    <Main breadcrumbs={[{ label: "Scrapes" }]} className="flex flex-col gap-4">
      <ScrapesContent />
    </Main>
  );
}
