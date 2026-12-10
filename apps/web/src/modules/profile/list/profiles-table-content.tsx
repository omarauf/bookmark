import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import type { Profile } from "@workspace/contracts/views/profile";
import { User } from "lucide-react";
import { useMemo } from "react";
import { staticFile } from "@/api/static-file";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { DataTableSkeleton } from "@/components/data-table/data-table-skeleton";
import { EmptyContent } from "@/components/empty-content";
import { QueryError } from "@/components/query-error";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useDataTable } from "@/hooks/use-data-table";
import type { DataTableFeatures } from "@/lib/data-table-features";
import { cn } from "@/lib/utils";
import { fDate } from "@/utils/format-time";
import { platformStyles } from "../badges/platform";
import { useProfiles } from "../hooks/use-profiles";

function getColumns(): ColumnDef<DataTableFeatures, Profile>[] {
  return [
    {
      id: "avatar",
      header: () => null,
      cell: ({ row }) => (
        <Avatar className="h-8 w-8">
          <AvatarImage src={staticFile(row.original.avatar)} alt={row.original.username} />
          <AvatarFallback>
            <User className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      ),
      enableSorting: false,
      size: 48,
    },
    {
      id: "name",
      accessorKey: "name",
      header: ({ column }) => <DataTableColumnHeader column={column} label="Name" />,
      cell: ({ row }) => (
        <Link
          to="/profiles/$id"
          params={{ id: row.original.id }}
          className="flex flex-col hover:underline"
        >
          <span className="font-medium text-sm">{row.original.name}</span>
          <span className="text-muted-foreground text-xs">@{row.original.username}</span>
        </Link>
      ),
      enableSorting: false,
    },
    {
      id: "platform",
      accessorKey: "platform",
      header: ({ column }) => <DataTableColumnHeader column={column} label="Platform" />,
      cell: ({ row }) => {
        const style = platformStyles[row.original.platform];
        return (
          <Badge variant="outline" className={cn("font-semibold text-[10px]", style.badge)}>
            {style.label}
          </Badge>
        );
      },
      enableSorting: false,
    },
    {
      id: "postCount",
      accessorKey: "postCount",
      header: ({ column }) => <DataTableColumnHeader column={column} label="Posts" />,
      cell: ({ row }) => <span className="text-sm">{row.original.postCount ?? 0}</span>,
      enableSorting: false,
    },
    {
      id: "tagCount",
      accessorKey: "tagCount",
      header: ({ column }) => <DataTableColumnHeader column={column} label="Tags" />,
      cell: ({ row }) => <span className="text-sm">{row.original.tagCount ?? 0}</span>,
      enableSorting: false,
    },
    {
      id: "addedAt",
      accessorKey: "addedAt",
      header: ({ column }) => <DataTableColumnHeader column={column} label="Added" />,
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-muted-foreground text-sm">
          {fDate(row.original.addedAt)}
        </span>
      ),
      enableSorting: false,
    },
  ];
}

type Props = {
  className?: string;
};

export function ProfilesTableContent({ className }: Props) {
  const { data, error, isPending, isFetching, refetch, isEmptyDataset, perPage } = useProfiles();

  if (isPending) {
    return <DataTableSkeleton columnCount={6} rowCount={perPage} className={className} />;
  }

  if (!data) {
    return (
      <QueryError
        title="Couldn't load profiles"
        error={error}
        onRetry={() => void refetch()}
        isRetrying={isFetching}
      />
    );
  }

  if (isEmptyDataset) {
    return (
      <EmptyContent show icon={User} title="No profiles yet" description="" className={className} />
    );
  }

  return <ProfileRows data={data} className={className} />;
}

function ProfileRows({
  data,
  className,
}: {
  data: NonNullable<ReturnType<typeof useProfiles>["data"]>;
  className?: string;
}) {
  const columns = useMemo(() => getColumns(), []);

  const { table } = useDataTable({
    data: data.items,
    columns,
    shallow: false,
    history: "push",
    pageCount: data.totalPages,
    rowCount: data.total,
    getRowId: (row) => row.id,
    initialState: {
      columnVisibility: {},
    },
  });

  return (
    <ScrollArea className={cn("min-h-0", className)}>
      <DataTable table={table}></DataTable>
    </ScrollArea>
  );
}
