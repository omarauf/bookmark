import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const placeholders = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function AnimeLoadingState({ className }: { className?: string }) {
  return (
    <div
      className={cn("grid content-start gap-4 overflow-hidden py-4", className)}
      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))" }}
    >
      {placeholders.map((placeholder) => (
        <Card key={placeholder} className="gap-1 bg-transparent p-0">
          <div className="relative aspect-2/3">
            <Skeleton className="absolute inset-0 rounded-none" />
            <Skeleton className="absolute top-2 left-2 h-4 w-8 bg-background/60" />
            <Skeleton className="absolute top-2 right-2 h-4 w-8 bg-background/60" />
          </div>

          <div className="flex flex-col gap-1 p-2">
            <div className="flex h-3.75 items-center">
              <Skeleton className="h-3 w-4/5" />
            </div>
            <div className="flex h-3.75 items-center justify-between">
              <Skeleton className="h-2.5 w-6" />
              <Skeleton className="h-2.5 w-10" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
