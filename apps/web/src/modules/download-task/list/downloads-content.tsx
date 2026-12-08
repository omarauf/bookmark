import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { getRouteApi, Link } from "@tanstack/react-router";
import { ContentSkeleton } from "@/components/content-skeleton";
import { EmptyContent } from "@/components/empty-content";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { QueryError } from "@/components/query-error";
import { orpc } from "@/integrations/orpc";
import { StatsOverview } from "../stats-overview";
import { DownloadTaskItem } from "../task-item";

const Route = getRouteApi("/_authenticated/jobs/downloads");

export function DownloadsContent() {
  const search = Route.useSearch();
  const downloadTypes = ["download_media", "youtube_download"] as const;
  const hasFilters = !!(search.status || search.type || search.resourceType || search.resourceId);

  const stats = useQuery(orpc.job.stats.queryOptions({ input: { types: [...downloadTypes] } }));

  const query = useInfiniteQuery(
    orpc.job.list.infiniteOptions({
      initialPageParam: 1,
      input: (page) => ({
        ...search,
        types: [...downloadTypes],
        page,
        perPage: 30,
      }),
      getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
    }),
  );

  const flatItems = query.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <>
      <div className="mb-10 animate-stagger-2">
        {stats.isPending ? (
          <ContentSkeleton />
        ) : stats.data ? (
          <StatsOverview stats={stats.data} />
        ) : (
          <QueryError
            title="Couldn't load download statistics"
            error={stats.error}
            onRetry={() => void stats.refetch()}
            isRetrying={stats.isFetching}
          />
        )}
      </div>

      <div className="mb-6 flex animate-stagger-3 items-center gap-6 border-muted/30 border-b pb-4">
        <Link
          to="/jobs/downloads"
          className="font-medium text-muted-foreground text-xs uppercase tracking-widest transition-colors hover:text-foreground aria-[current=page]:text-foreground"
        >
          All
        </Link>
        <Link
          to="/jobs/downloads"
          search={{ status: "pending" }}
          className="font-medium text-muted-foreground text-xs uppercase tracking-widest transition-colors hover:text-foreground aria-[current=page]:text-foreground"
        >
          Pending
        </Link>
        <Link
          to="/jobs/downloads"
          search={{ status: "processing" }}
          className="font-medium text-muted-foreground text-xs uppercase tracking-widest transition-colors hover:text-foreground aria-[current=page]:text-foreground"
        >
          Active
        </Link>
        <Link
          to="/jobs/downloads"
          search={{ status: "failed" }}
          className="relative font-medium text-muted-foreground text-xs uppercase tracking-widest transition-colors hover:text-foreground aria-[current=page]:text-foreground"
        >
          Failed
          {!!stats.data?.failed && (
            <span className="absolute -top-1 -right-3 h-1.5 w-1.5 rounded-full bg-red-500" />
          )}
        </Link>
      </div>

      <div className="animate-stagger-4 space-y-4 pb-4">
        <div className="grid grid-cols-12 gap-4 px-2 text-muted-foreground/60 text-xs tracking-wider">
          <div className="col-span-5 md:col-span-6">RESOURCE</div>
          <div className="col-span-3 text-right">METRICS</div>
          <div className="col-span-4 text-right md:col-span-3">STATUS</div>
        </div>
      </div>

      <div className="flex h-full min-h-0 animate-stagger-5">
        {query.isPending ? (
          <ContentSkeleton />
        ) : !query.data ? (
          <QueryError
            title="Couldn't load downloads"
            error={query.error}
            onRetry={() => void query.refetch()}
            isRetrying={query.isFetching}
          />
        ) : flatItems.length === 0 ? (
          <EmptyContent
            show
            title={hasFilters ? "No matching downloads" : "No downloads yet"}
            description=""
          />
        ) : (
          <InfiniteScroll
            onLoadMore={query.fetchNextPage}
            hasNextPage={query.hasNextPage}
            isFetchingNextPage={query.isFetchingNextPage}
            nextPageError={query.isFetchNextPageError ? query.error : null}
            className="pb-4"
          >
            {flatItems.map((task) => (
              <DownloadTaskItem key={task.id} task={task} />
            ))}
          </InfiniteScroll>
        )}
      </div>
    </>
  );
}
