import { Main } from "@/layout/main";
import { UploadButton } from "../upload";
import { ScrapesContent } from "./scrapes-content";
import { ScrapesHeader } from "./scrapes-header";
import { useScrapes } from "./use-scrapes";

export function ScrapesPage() {
  const query = useScrapes();
  return (
    <Main breadcrumbs={[{ label: "Scrapes" }]} className="p-4">
      <div className="flex items-center justify-between">
        <ScrapesHeader totalCount={query.totalCount} />
        <UploadButton />
      </div>
      <ScrapesContent query={query} />
    </Main>
  );
}
