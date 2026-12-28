import type { Scrape } from "@workspace/contracts/scrape";
import React from "react";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableSkeleton } from "@/components/data-table/data-table-skeleton";
import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";
import { EmptyContent } from "@/components/empty-content";
import { QueryError } from "@/components/query-error";
import { useDataTable } from "@/hooks/use-data-table";
import type { DataTableRowAction } from "@/lib/data-table-types";
import { useGetScrapeTableColumns } from "@/modules/scrapes/column";
import { DeleteScrapesDialog } from "@/modules/scrapes/delete";
import { ProcessScrapeDialog } from "@/modules/scrapes/process";
import { UploadButton } from "../upload";
import { useScrapes } from "./use-scrapes";

export function ScrapesContent() {
  const { data, error, isPending, isFetching, refetch, isEmptyDataset, perPage } = useScrapes();
  if (isPending) {
    return <DataTableSkeleton columnCount={6} rowCount={perPage} />;
  }

  if (!data) {
    return (
      <QueryError
        title="Couldn't load scrapes"
        error={error}
        onRetry={() => void refetch()}
        isRetrying={isFetching}
      />
    );
  }

  if (isEmptyDataset) {
    return <EmptyContent show title="No scrapes yet" action={<UploadButton />} />;
  }

  return <ScrapesTable data={data} />;
}

function ScrapesTable({ data }: { data: NonNullable<ReturnType<typeof useScrapes>["data"]> }) {
  const [rowAction, setRowAction] = React.useState<DataTableRowAction<Scrape>>();

  const columns = useGetScrapeTableColumns({ setRowAction });

  const { table } = useDataTable({
    data: data.items,
    rowCount: data.total,
    columns,
    pageCount: data.totalPages,
    shallow: false,
    history: "push",
    getRowId: (row) => row.id,
  });

  return (
    <div>
      <DataTable table={table}>
        <DataTableToolbar table={table} className="p-0">
          <UploadButton />
        </DataTableToolbar>
      </DataTable>

      <ProcessScrapeDialog
        scrape={rowAction?.variant === "process" ? rowAction.row.original : undefined}
        onClose={() => setRowAction(undefined)}
      />

      <DeleteScrapesDialog
        open={rowAction?.variant === "delete"}
        onOpenChange={() => setRowAction(undefined)}
        scrapes={rowAction?.row.original ? [rowAction?.row.original] : []}
        showTrigger={false}
        onSuccess={() => rowAction?.row.toggleSelected(false)}
      />
    </div>
  );
}
