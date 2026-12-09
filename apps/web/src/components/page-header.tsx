import { Link, type LinkProps } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  header: React.ReactNode;
  subHeader?: React.ReactNode;
  action?: React.ReactNode;
  children?: React.ReactNode;
  backTo?: LinkProps["to"];
};

export function PageHeader({ header, subHeader, action, children, backTo }: Props) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex min-w-0 items-start gap-2">
        {backTo && (
          <Button render={<Link to={backTo} />} variant="ghost" size="icon-sm" aria-label="Go back">
            <ArrowLeft className="size-4" />
          </Button>
        )}

        <header className="min-w-0 space-y-1">
          <h1 className="font-semibold text-xl">{header}</h1>

          {subHeader && (
            <p role="status" className="text-muted-foreground text-sm">
              {subHeader}
            </p>
          )}

          {children}
        </header>
      </div>

      {action}
    </div>
  );
}
