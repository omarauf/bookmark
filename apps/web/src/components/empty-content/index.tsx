import React from "react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent as EmptyActions,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: React.ElementType;
  show: boolean;
  title?: string;
  description?: string;
  action?:
    | React.ReactElement
    | {
        label: string;
        icon?: React.ElementType;
        onClick: () => void;
      };
  className?: string;
}

export function EmptyContent({
  icon: Icon,
  title = "No data found",
  description = "There is currently no data to display.",
  action,
  show,
  className,
}: EmptyStateProps) {
  if (!show) return null;

  return (
    <Empty className={cn("h-full border", className)}>
      <EmptyHeader>
        {Icon && (
          <EmptyMedia>
            <Icon />
          </EmptyMedia>
        )}
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>

      {renderAction(action)}
    </Empty>
  );
}

function renderAction(action: EmptyStateProps["action"]) {
  if (!action) return null;

  if (React.isValidElement(action)) {
    return <EmptyActions>{action}</EmptyActions>;
  }

  const { label, icon: Icon, onClick } = action;

  return (
    <EmptyActions>
      <Button onClick={onClick} variant="outline" size="sm">
        {Icon && <Icon className="mr-2 h-4 w-4" />}
        {label}
      </Button>
    </EmptyActions>
  );
}
