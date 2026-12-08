import type { UseQueryResult } from "@tanstack/react-query";
import type { Scrape } from "@workspace/contracts/scrape";
import { ContentSkeleton } from "@/components/content-skeleton";
import { QueryError } from "@/components/query-error";
import { ScrapeContent } from "@/modules/scrapes/details/content";
import { ScrapeDetails } from "@/modules/scrapes/details/details";

export function ScrapeDetailContent({ id, query }: { id: string; query: UseQueryResult<Scrape> }) {
  if (query.isPending) return <ContentSkeleton />;

  if (!query.data) {
    return (
      <QueryError
        title="Couldn't load scrape"
        error={query.error}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  }

  const scrape = query.data;

  return (
    <>
      <ScrapeDetails scrape={scrape} />

      <ScrapeContent id={id} platform={scrape.platform} />
    </>
  );
}
