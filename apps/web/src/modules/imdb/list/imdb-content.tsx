import { useNavigate } from "@tanstack/react-router";
import { EmptyContent } from "@/components/empty-content";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { QueryError } from "@/components/query-error";
import { cn } from "@/lib/utils";
import { ImdbCard } from "../card";
import { EmptyImdb } from "../components/empty";
import { useImdbQuery } from "../hooks/use-imdb-query";
import { ImdbLoadingState } from "./imdb-loading-state";

export function ImdbContent({ className }: { className?: string }) {
  const query = useImdbQuery();
  const navigate = useNavigate({ from: "/imdb/" });

  if (query.isPending) {
    return <ImdbLoadingState className={className} />;
  }

  if (!query.data) {
    return (
      <div className={cn("py-4", className)}>
        <QueryError
          title="Couldn't load IMDb titles"
          error={query.error}
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      </div>
    );
  }

  const flatItems = query.data.pages.flatMap((page) => page.items);

  if (query.isEmptyDataset) {
    return (
      <div className={cn("py-4", className)}>
        <EmptyImdb />
      </div>
    );
  }

  if (query.isEmpty) {
    return (
      <div className={cn("py-4", className)}>
        <EmptyContent
          show
          title="No matches"
          description="Try adjusting your filters."
          action={{
            label: "Reset filters",
            onClick: () => void navigate({ search: { page: 1 } }),
          }}
        />
      </div>
    );
  }

  return (
    <InfiniteScroll
      onLoadMore={query.fetchNextPage}
      hasNextPage={query.hasNextPage}
      isFetchingNextPage={query.isFetchingNextPage}
      nextPageError={query.isFetchNextPageError ? query.error : null}
      className={cn("py-4", className)}
    >
      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
        }}
      >
        {flatItems.map((item) => (
          <ImdbCard key={item.id} imdb={item} />
        ))}
      </div>
    </InfiniteScroll>
  );
}
