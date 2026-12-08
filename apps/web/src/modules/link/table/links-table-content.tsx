import type { Link } from "@workspace/contracts/views/link";
import { useState } from "react";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableToolbar } from "@/components/data-table/data-table-toolbar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useDataTable } from "@/hooks/use-data-table";
import type { DataTableRowAction } from "@/lib/data-table-types";
import { DeleteLinksDialog } from "../dialogs/delete-dialog";
import { useLinkTableColumns } from "./columns";

function LinkRows({ data }: { data: NonNullable<ReturnType<typeof useLinks>["data"]> }) {
  const [rowAction, setRowAction] = useState<DataTableRowAction<Link> | undefined>();

  const columns = useLinkTableColumns({ setRowAction });

  const { table } = useDataTable({
    data: data.items,
    rowCount: data.total,
    columns,
    shallow: false,
    history: "push",
    pageCount: data.totalPages,
    getRowId: (row) => row.id,
  });

  return (
    <div className="flex min-h-0">
      <ScrollArea className="w-full">
        <DataTable table={table} className="p-4">
          <DataTableToolbar table={table} />
        </DataTable>

        {rowAction?.variant === "delete" && (
          <DeleteLinksDialog
            open
            onOpenChange={() => setRowAction(undefined)}
            linkIds={[rowAction.row.original.id]}
            showTrigger={false}
          />
        )}
      </ScrollArea>
    </div>
  );
}

import { DataTableSkeleton } from "@/components/data-table/data-table-skeleton";
import { EmptyContent } from "@/components/empty-content";
import { QueryError } from "@/components/query-error";
import type { useLinks } from "./use-links";

export function LinksTableContent({ query }: { query: ReturnType<typeof useLinks> }) {
  const { data, error, isPending, isFetching, refetch, isEmptyDataset, perPage } = query;
  if (isPending)
    return <DataTableSkeleton columnCount={6} rowCount={perPage} className="p-4" filterCount={3} />;
  if (!data)
    return (
      <QueryError
        title="Couldn't load links"
        error={error}
        onRetry={() => void refetch()}
        isRetrying={isFetching}
      />
    );
  if (isEmptyDataset) return <EmptyContent show title="No links yet" description="" />;
  return <LinkRows data={data} />;
}
