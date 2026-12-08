import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function ContentSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("grid gap-3 p-4", className)}>
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}
