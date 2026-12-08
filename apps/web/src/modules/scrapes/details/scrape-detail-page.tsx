import { useQuery } from "@tanstack/react-query";
import { getRouteApi, Link } from "@tanstack/react-router";
import { ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { orpc } from "@/integrations/orpc";
import { Main } from "@/layout/main";
import { ScrapeDetailContent } from "./scrape-detail-content";

export function ScrapeDetailPage() {
  const { id } = getRouteApi("/_authenticated/scrapes/$id").useParams();

  const query = useQuery(orpc.scrape.get.queryOptions({ input: { id } }));
  const scrape = query.data;

  return (
    <Main layout="fixed" className="space-y-6 px-4 pt-6" noHeader>
      <div className="flex min-w-0 shrink-0 flex-wrap items-center gap-2">
        <Button
          render={<Link to="/scrapes" />}
          variant="ghost"
          size="icon-sm"
          aria-label="Back to scrapes"
        >
          <ArrowLeft />
        </Button>
        {scrape ? (
          <>
            <h1 className="min-w-0 max-w-full flex-1 truncate font-medium text-lg tracking-tight sm:flex-none">
              {scrape.filename}
            </h1>
            <span className="text-muted-foreground text-xs capitalize">{scrape.platform}</span>
            <span className="ml-auto flex items-center gap-1.5 text-sm">
              {scrape.processedAt && <Check className="size-4 text-primary" aria-hidden="true" />}
              {scrape.processedAt ? "Processed" : "Unprocessed"}
            </span>
          </>
        ) : (
          <h1 className="font-medium text-lg">Scrape Details</h1>
        )}
      </div>
      <ScrapeDetailContent id={id} query={query} />
    </Main>
  );
}
