import type { UseQueryResult } from "@tanstack/react-query";
import type { Job } from "@workspace/contracts/job";
import { ContentSkeleton } from "@/components/content-skeleton";
import { QueryError } from "@/components/query-error";
import { ScrollArea } from "@/components/ui/scroll-area";
import { JobCards } from "@/modules/jobs/components/job-cards";

export function JobDetailContent({ query }: { query: UseQueryResult<Job> }) {
  if (query.isPending) return <ContentSkeleton />;

  if (!query.data) {
    return (
      <QueryError
        title="Couldn't load job"
        error={query.error}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  }

  const job = query.data;

  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <JobCards.Metadata job={job} />

          <JobCards.Timeline job={job} />
        </div>

        <div className="space-y-6 lg:col-span-2">
          <JobCards.Progress job={job} />

          <JobCards.Error job={job} />

          <JobCards.Log job={job} />
        </div>
      </div>
    </ScrollArea>
  );
}
