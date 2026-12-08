import { ScrollArea } from "@/components/ui/scroll-area";
import { Main } from "@/layout/main";
import { JobMetrics } from "@/modules/jobs/components/job-metrics";
import { JobFilter } from "@/modules/jobs/filter";
import { JobsContent } from "./jobs-content";
import { JobsHeader } from "./jobs-header";
import { useJobs } from "./use-jobs";

export function JobsPage() {
  const query = useJobs();
  return (
    <Main
      layout="fixed"
      className="min-h-0 min-w-0 flex-col p-0 md:flex-row"
      headerClassName="border-b"
    >
      <JobFilter />

      <ScrollArea className="min-h-0 min-w-0 flex-1">
        <JobMetrics className="border-b" />

        <JobsHeader totalCount={query.totalCount} />
        <JobsContent query={query} />
      </ScrollArea>
    </Main>
  );
}
