import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const placeholders = [1, 2, 3, 4, 5, 6];

export function YoutubeLoadingState({ className }: { className?: string }) {
  return (
    <div
      className={cn("grid gap-4 overflow-hidden py-4", className)}
      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}
    >
      {placeholders.map((placeholder) => (
        <Card key={placeholder} className="gap-0 p-0">
          <div className="relative aspect-video">
            <Skeleton className="absolute inset-0 rounded-none" />
            <Skeleton className="absolute right-2 bottom-2 h-5 w-10 bg-background/60" />
          </div>

          <div className="flex flex-1 flex-col gap-2.5 p-3">
            <Skeleton className="my-0.5 h-4 w-4/5" />
            <Skeleton className="my-0.5 h-3 w-2/5" />

            <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <Skeleton className="h-3 w-9" />
              <Skeleton className="h-3 w-8" />
              <Skeleton className="h-3 w-7" />
              <Skeleton className="ml-auto h-3 w-14" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
