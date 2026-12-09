import { useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { orpc } from "@/integrations/orpc";
import { Main } from "@/layout/main";
import { JobCancelButton } from "../components/buttons/cancel";
import { JobRetryButton } from "../components/buttons/retry";
import { JobDetailContent } from "./job-detail-content";

export function JobDetailPage() {
  const { id } = useParams({ from: "/_authenticated/jobs/$id" });

  const query = useQuery(
    orpc.job.get.queryOptions({ input: { id }, refetchInterval: 2000, staleTime: 0 }),
  );
  const job = query.data;

  return (
    <Main
      className="flex flex-col gap-4"
      breadcrumbs={[
        { label: "Jobs", value: "/jobs" },
        { label: job?.id.split("-")[0] ?? "Loading..." },
      ]}
    >
      <PageHeader
        header={job ? `Job ${job.id}` : "Loading..."}
        backTo="/jobs"
        action={
          job && (
            <div className="flex items-center gap-2">
              <JobRetryButton job={job} />
              <JobCancelButton job={job} />
            </div>
          )
        }
      />

      <JobDetailContent query={query} />
    </Main>
  );
}
