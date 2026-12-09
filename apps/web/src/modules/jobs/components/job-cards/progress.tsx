import type { Job } from "@workspace/contracts/job";
import { cn } from "cn";
import { Activity, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  job: Job;
};

export function JobProgressCard({ job }: Props) {
  if (job.progress === undefined) return null;

  const progress = Math.min(100, Math.max(0, job.progress));
  const isCompleted = progress === 100;

  return (
    <Card className="border-border/50 shadow-none">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 font-medium text-muted-foreground text-sm">
          {isCompleted ? (
            <CheckCircle2 className="size-4 text-primary" />
          ) : (
            <Activity className="size-4" />
          )}
          Progress
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        <div role="progressbar" className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn(`h-full rounded-full bg-primary transition-all duration-500 ease-out`)}
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-end justify-between">
          <p className="text-muted-foreground text-xs">
            {isCompleted ? "Progress complete" : "Job is in progress"}
          </p>

          <span className="font-semibold tabular-nums tracking-tight">
            {progress}
            <span className="ml-0.5 font-normal text-muted-foreground text-sm">%</span>
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
