"use client";

import {
  type CellContext,
  type ColumnDef,
  type HeaderContext,
  type RowData,
  Subscribe,
} from "@tanstack/react-table";
import { cn } from "cn";
import { Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { DataTableFeatures } from "@/lib/data-table-features";

interface GetDataTableSelectColumnOptions<TData extends RowData>
  extends Omit<Partial<ColumnDef<DataTableFeatures, TData>>, "id" | "header" | "cell"> {
  debug?: boolean;
  /**
   * Adds a menu to the header checkbox for selecting every row across all
   * pages. Read the result with `table.getBulkSelection()`.
   */
  bulkSelect?: boolean;
  /** Plural noun for the bulk select menu, e.g. "contacts". */
  bulkSelectLabel?: string;
}

export function getDataTableSelectColumn<TData extends RowData>({
  bulkSelect = false,
  bulkSelectLabel = "rows",
  size = bulkSelect ? 56 : 40,
  enableHiding = false,
  enableSorting = false,
  debug = false,
  ...props
}: GetDataTableSelectColumnOptions<TData> = {}): ColumnDef<DataTableFeatures, TData> {
  return {
    id: "select",
    header: ({ table }) =>
      bulkSelect ? (
        <DataTableBulkSelectHeader table={table} label={bulkSelectLabel} debug={debug} />
      ) : (
        <DataTableSelectHeader table={table} debug={debug} />
      ),
    cell: ({ row }) => <DataTableSelectCell row={row} debug={debug} />,
    size,
    enableHiding,
    enableSorting,
    ...props,
  };
}

interface DataTableSelectHeaderProps<TData extends RowData>
  extends Pick<HeaderContext<DataTableFeatures, TData>, "table"> {
  debug?: boolean;
}

function DataTableSelectHeader<TData extends RowData>({
  table,
  debug,
}: DataTableSelectHeaderProps<TData>) {
  return (
    // Paging, sorting and filtering change the page's rows too, not just selection.
    <Subscribe
      source={table.store}
      selector={() => ({
        checked: table.getIsAllPageRowsSelected(),
        indeterminate: table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected(),
      })}
    >
      {({ checked, indeterminate }) => (
        <Checkbox
          aria-label="Select all"
          data-tour="table-select-all"
          className={getHitboxClassName(debug)}
          checked={checked}
          indeterminate={indeterminate}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(value)}
        />
      )}
    </Subscribe>
  );
}

interface DataTableBulkSelectHeaderProps<TData extends RowData>
  extends DataTableSelectHeaderProps<TData> {
  label: string;
}

function DataTableBulkSelectHeader<TData extends RowData>({
  table,
  label,
  debug,
}: DataTableBulkSelectHeaderProps<TData>) {
  return (
    <Subscribe
      source={table.store}
      selector={(state) => ({
        isAllSelected: state.bulkSelectAll,
        isPageSelected: table.getIsAllPageRowsSelected(),
        isSomePageSelected: table.getIsSomePageRowsSelected(),
        hasSelection: table.getBulkSelection().count > 0,
        pageRowCount: table.getRowModel().rows.length,
        rowCount: table.getRowCount(),
      })}
    >
      {({
        isAllSelected,
        isPageSelected,
        isSomePageSelected,
        hasSelection,
        pageRowCount,
        rowCount,
      }) => (
        <div data-tour="table-select-all" className="flex items-center">
          <Checkbox
            aria-label={`Select all ${label} on this page`}
            className={getHitboxClassName(debug)}
            checked={isAllSelected || isPageSelected}
            indeterminate={!isAllSelected && isSomePageSelected && !isPageSelected}
            onCheckedChange={(value) => {
              if (isAllSelected) table.clearBulkSelection();
              else table.toggleAllPageRowsSelected(value);
            }}
          />
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  aria-label={`Selection options for ${label}`}
                  variant="ghost"
                  size="icon-xs"
                  className="text-muted-foreground"
                />
              }
            >
              <ChevronDown />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-52">
              <DropdownMenuItem disabled={pageRowCount === 0} onClick={table.selectBulkPage}>
                <span className="flex-1">Select this page ({pageRowCount})</span>
                {!isAllSelected && isPageSelected ? <Check /> : null}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={rowCount === 0}
                onClick={() => table.setBulkSelectAll(true)}
              >
                <span className="flex-1">
                  Select all {label} ({rowCount.toLocaleString()})
                </span>
                {isAllSelected ? <Check /> : null}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled={!hasSelection} onClick={table.clearBulkSelection}>
                Clear selection
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </Subscribe>
  );
}

function getHitboxClassName(debug?: boolean) {
  return cn(
    "select-none after:-inset-2",
    debug && "after:border after:border-dashed after:border-red-500 after:bg-red-500/20",
  );
}

interface DataTableSelectCellProps<TData extends RowData>
  extends Pick<CellContext<DataTableFeatures, TData>, "row"> {
  debug?: boolean;
}

function DataTableSelectCell<TData extends RowData>({
  row,
  debug,
}: DataTableSelectCellProps<TData>) {
  return (
    <Subscribe
      source={row.table.store}
      selector={(state) => ({
        isAllSelected: state.bulkSelectAll,
        isSelected: state.bulkSelectAll || state.rowSelection[row.id] === true,
      })}
    >
      {({ isAllSelected, isSelected }) => (
        <Checkbox
          aria-label="Select row"
          className={getHitboxClassName(debug)}
          checked={isSelected}
          onClick={(event) => {
            // Leaving "all" mode keeps this page selected, minus the clicked row.
            if (isAllSelected) {
              row.table.selectBulkPage();
              row.toggleSelected(false);
              return;
            }

            if (row.table.options.enableRowRangeSelection !== true) {
              row.toggleSelected(!isSelected);
              return;
            }

            if (event.shiftKey) event.preventDefault();

            row.getToggleSelectedHandler()({
              target: { checked: !isSelected },
              shiftKey: event.shiftKey,
              nativeEvent: event.nativeEvent,
            });
          }}
        />
      )}
    </Subscribe>
  );
}
