import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <Main className="flex h-full flex-col p-0">
      <div className="flex items-center justify-between border-border/50 border-b px-6 py-4">
        <div className="flex items-center gap-4">
          <Button render={<Link to="/jobs" />} variant="ghost" size="sm" className="px-2">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="font-medium text-lg tracking-tight">Job Detail</h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{id}</p>
          </div>
        </div>
        {job && (
          <div className="flex items-center gap-2">
            <JobRetryButton job={job} />
            <JobCancelButton job={job} />
          </div>
        )}
      </div>

      <JobDetailContent query={query} />
    </Main>
  );
}
