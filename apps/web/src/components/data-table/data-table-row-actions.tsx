"use client";

import type { Row, RowData } from "@tanstack/react-table";
import { Ellipsis } from "lucide-react";
import type * as React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { DataTableFeatures } from "@/lib/data-table-features";

export interface RowActionsContext<TData extends RowData, TAction extends string> {
  row: Row<DataTableFeatures, TData>;
  data: TData;
  /** The action whose dialog is open, if any. */
  action?: TAction;
  openAction: (action: TAction) => void;
  closeAction: () => void;
  /** Pass to a dialog's `onOpenChange`; closing it clears the action. */
  onOpenChange: (open: boolean) => void;
}

interface DataTableRowActionsProps<TData extends RowData, TAction extends string> {
  row: Row<DataTableFeatures, TData>;
  /** Menu items. Call `openAction` to open the matching dialog. */
  children: (context: RowActionsContext<TData, TAction>) => React.ReactNode;
  /** Dialogs rendered outside the menu, so they stay open after it closes. */
  dialogs?: (context: RowActionsContext<TData, TAction>) => React.ReactNode;
  align?: React.ComponentProps<typeof DropdownMenuContent>["align"];
  className?: string;
  tour?: string;
}

export function DataTableRowActions<TData extends RowData, TAction extends string>({
  row,
  children,
  dialogs,
  align = "end",
  className = "w-40",
  tour,
}: DataTableRowActionsProps<TData, TAction>) {
  const [action, setAction] = useState<TAction>();

  const context: RowActionsContext<TData, TAction> = {
    row,
    data: row.original,
    action,
    openAction: setAction,
    closeAction: () => setAction(undefined),
    onOpenChange: (open) => {
      if (!open) setAction(undefined);
    },
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              aria-label={`Open actions for row ${row.getDisplayIndex() + 1}`}
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground data-popup-open:bg-accent"
              data-tour={tour}
            />
          }
        >
          <Ellipsis />
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} className={className}>
          {children(context)}
        </DropdownMenuContent>
      </DropdownMenu>

      {dialogs?.(context)}
    </>
  );
}
