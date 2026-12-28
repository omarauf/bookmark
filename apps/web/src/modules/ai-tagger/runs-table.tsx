import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AiTagRun } from "@workspace/contracts/ai-tagger";
import { Fragment, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { orpc } from "@/integrations/orpc";
import { getError } from "@/utils/error";

const PER_PAGE = 10;

const tokenFormat = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

const isRunning = (run: AiTagRun) => run.pending > 0;

const describeFilter = (run: AiTagRun) =>
  [
    run.filter.platforms?.join("/") || "all platforms",
    run.filter.kinds.join("/"),
    run.filter.untaggedOnly && "untagged",
    `${run.filter.sortBy} ${run.filter.sortOrder}`,
  ]
    .filter(Boolean)
    .join(", ");

/** Run history; click a row to see what each item got. Polls while any run is still working. */
export function RunsTable() {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);

  const runsQuery = useQuery({
    ...orpc.aiTagger.runs.queryOptions({ input: { page, perPage: PER_PAGE } }),
    placeholderData: keepPreviousData,
    refetchInterval: (query) => (query.state.data?.items.some(isRunning) ? 3000 : false),
  });

  const cancelMutation = useMutation(orpc.aiTagger.cancel.mutationOptions());

  const cancel = async (runId: string) => {
    try {
      const { cancelled } = await cancelMutation.mutateAsync({ runId });
      toast.success(`Cancelled ${cancelled} items`);
      await queryClient.invalidateQueries({ queryKey: orpc.aiTagger.key() });
    } catch (error) {
      toast.error(getError(error, "Failed to cancel run"));
    }
  };

  const data = runsQuery.data;
  const runs = data?.items ?? [];

  return (
    <section className="flex flex-col gap-2">
      {runs.length === 0 ? (
        <p className="text-muted-foreground text-sm">No runs yet.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Started</TableHead>
              <TableHead>Filter</TableHead>
              <TableHead>Model</TableHead>
              <TableHead className="w-40">Progress</TableHead>
              <TableHead>Tags +</TableHead>
              <TableHead>Coll +</TableHead>
              <TableHead>Tokens in / out</TableHead>
              <TableHead>Est. cost</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {runs.map((run) => {
              const done = run.applied + run.failed;
              const cancelled = run.total - done - run.pending;
              // Runs from before usage tracking have no tokens recorded.
              const hasUsage = run.inputTokens > 0;
              const percent = run.total ? Math.round((done / run.total) * 100) : 0;

              return (
                <Fragment key={run.id}>
                  <TableRow>
                    <TableCell className="tabular-nums">{run.createdAt.toLocaleString()}</TableCell>
                    <TableCell>{describeFilter(run)}</TableCell>
                    <TableCell className="text-muted-foreground">{run.settings.model}</TableCell>
                    <TableCell>
                      <div className="h-1 w-full overflow-hidden rounded bg-muted">
                        <div className="h-full bg-foreground" style={{ width: `${percent}%` }} />
                      </div>
                      <span className="text-muted-foreground text-xs tabular-nums">
                        {done}/{run.total}
                        {run.failed > 0 && (
                          <span className="text-destructive"> · {run.failed} failed</span>
                        )}
                        {cancelled > 0 && <span> · {cancelled} cancelled</span>}
                      </span>
                    </TableCell>
                    <TableCell className="text-green-400 tabular-nums">{run.newTags}</TableCell>
                    <TableCell className="text-green-400 tabular-nums">
                      {run.newCollections}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {hasUsage
                        ? `${tokenFormat.format(run.inputTokens)} / ${tokenFormat.format(run.outputTokens)}`
                        : "-"}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {hasUsage ? `$${run.cost.toFixed(run.cost < 1 ? 4 : 2)}` : "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      {isRunning(run) && (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={cancelMutation.isPending}
                          onClick={(e) => {
                            e.stopPropagation();
                            void cancel(run.id);
                          }}
                        >
                          Cancel
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                </Fragment>
              );
            })}
          </TableBody>
        </Table>
      )}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 text-muted-foreground text-sm">
          <span className="tabular-nums">
            {data.page} / {data.totalPages}
          </span>
          <Button
            size="sm"
            variant="ghost"
            disabled={!data.hasPreviousPage}
            onClick={() => setPage((p) => p - 1)}
          >
            Prev
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={!data.hasNextPage}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </section>
  );
}
