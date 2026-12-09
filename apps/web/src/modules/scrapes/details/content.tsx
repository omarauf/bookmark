import { useQuery } from "@tanstack/react-query";
import type { Platform } from "@workspace/contracts/platform";
import { useCallback } from "react";
import { QueryError } from "@/components/query-error";
import { Skeleton } from "@/components/ui/skeleton";
import { orpc } from "@/integrations/orpc";
import { cn } from "@/lib/utils";
import { parseScrapeRows } from "./parse";
import { ScrapeTable } from "./table";

type Props = {
  id: string;
  platform?: Platform;
  className?: string;
};

export function ScrapeContent({ id, platform, className }: Props) {
  const select = useCallback(
    ({ content }: { content: string }) => parseScrapeRows(content, platform),
    [platform],
  );

  const query = useQuery({
    ...orpc.scrape.content.queryOptions({ input: { id } }),
    select,
    staleTime: Infinity,
    retry: false,
  });

  if (query.isPending || platform === undefined) {
    return (
      <div className={cn("flex flex-col gap-3", className)} role="status">
        <div className="flex justify-between">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-9 w-64" />
        </div>
        <Skeleton className="h-64 w-full" />
        <span className="sr-only">Loading scrape file</span>
      </div>
    );
  }

  if (!query.data) {
    return (
      <QueryError
        title="Couldn't load scrape file"
        error={query.error}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  }

  return <ScrapeTable key={id} rows={query.data} className={className} />;
}
