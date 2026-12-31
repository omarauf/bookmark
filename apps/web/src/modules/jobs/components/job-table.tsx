import type { Job } from "@workspace/contracts/job";
import { useCallback, useState } from "react";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { useGetJobTableColumns } from "@/modules/jobs/column";
import { JobLogsDialog } from "@/modules/jobs/job-logs-dialog";
import { JobCancelAllButton } from "./buttons/cancel-all";
import { JobDeleteButton } from "./buttons/delete";
import { ReclaimButton } from "./buttons/reclaim";
import { JobRefreshButton } from "./buttons/refresh";

type Props = {
  className?: string;
  items: Job[];
  totalCount: number;
  totalPages: number;
};

export function JobTable({ className, items, totalCount, totalPages }: Props) {
  const [logJob, setLogJob] = useState<Job>();
  const [logsOpen, setLogsOpen] = useState(false);

  const handleViewLogs = useCallback((job: Job) => {
    setLogJob(job);
    setLogsOpen(true);
  }, []);

  const columns = useGetJobTableColumns({ onViewLogs: handleViewLogs });

  const { table } = useDataTable({
    data: items,
    rowCount: totalCount,
    columns,
    pageCount: totalPages,
    shallow: false,
    history: "push",
    getRowId: (row) => row.id,
  });

  return (
    <>
      <DataTable table={table} className={className}>
        <DataTableToolbar table={table} className="p-0">
          <ReclaimButton />

          <JobRefreshButton />

          <JobCancelAllButton />

          <JobDeleteButton />
        </DataTableToolbar>
      </DataTable>

      <JobLogsDialog job={logJob} open={logsOpen} onOpenChange={setLogsOpen} />
    </>
  );
}
