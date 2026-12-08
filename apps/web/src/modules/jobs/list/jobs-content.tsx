import { DataTableSkeleton } from "@/components/data-table/data-table-skeleton";
import { EmptyContent } from "@/components/empty-content";
import { QueryError } from "@/components/query-error";
import { JobTable } from "../components/job-table";
import type { useJobs } from "./use-jobs";

export function JobsContent({ query }: { query: ReturnType<typeof useJobs> }) {
  const { data, error, isPending, isFetching, refetch, isEmptyDataset, perPage } = query;
  if (isPending)
    return <DataTableSkeleton columnCount={6} rowCount={perPage} className="p-4" filterCount={3} />;
  if (!data)
    return (
      <QueryError
        title="Couldn't load jobs"
        error={error}
        onRetry={() => void refetch()}
        isRetrying={isFetching}
      />
    );
  if (isEmptyDataset)
    return (
      <div className="p-4">
        <EmptyContent show title="No jobs yet" description="" />
      </div>
    );
  return (
    <JobTable
      className="p-4"
      items={data.items}
      totalCount={data.total}
      totalPages={data.totalPages}
    />
  );
}
