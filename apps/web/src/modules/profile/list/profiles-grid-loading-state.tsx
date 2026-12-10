import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const placeholders = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function ProfilesGridLoadingState() {
  return (
    <div
      className="grid content-start gap-4 overflow-hidden p-4"
      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}
    >
      {placeholders.map((placeholder) => (
        <Card key={placeholder} className="gap-0 border-border/50 p-0 shadow-none">
          <div className="flex items-center gap-3 p-3">
            <Skeleton className="size-12 shrink-0 rounded-full" />

            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex h-5 items-center">
                <Skeleton className="h-3 w-3/4" />
              </div>
              <div className="flex h-4 items-center">
                <Skeleton className="h-2.5 w-1/2" />
              </div>
            </div>

            <Skeleton className="size-4 shrink-0" />
          </div>

          <div className="flex items-center gap-3 border-border/50 border-t px-3 py-2.5">
            <Skeleton className="h-5 w-16" />
            <div className="ml-auto flex items-center gap-3">
              <Skeleton className="h-3 w-7" />
              <Skeleton className="h-3 w-7" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
