import { useNavigate } from "@tanstack/react-router";
import { EmptyContent } from "@/components/empty-content";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { QueryError } from "@/components/query-error";
import { ImdbCard } from "../card";
import { useImdbQuery } from "../hooks/use-imdb-query";
import { ImdbLoadingState } from "./imdb-loading-state";

export function ImdbContent({ className }: { className?: string }) {
  const query = useImdbQuery();
  const navigate = useNavigate({ from: "/imdb/" });

  const clearFilters = () => {
    void navigate({ search: { page: 1 } });
  };

  if (query.isPending) {
    return <ImdbLoadingState className={className} />;
  }

  if (!query.data) {
    return (
      <QueryError
        title="Couldn't load IMDb titles"
        error={query.error}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  }

  return (
    <InfiniteScroll
      onLoadMore={query.fetchNextPage}
      hasNextPage={query.hasNextPage}
      isFetchingNextPage={query.isFetchingNextPage}
      nextPageError={query.isFetchNextPageError ? query.error : null}
      className={className}
    >
      <div
        className="grid gap-4"
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))" }}
      >
        {query.flatItems.map((item) => (
          <ImdbCard key={item.id} imdb={item} />
        ))}
      </div>

      <EmptyContent
        show={query.flatItems.length === 0}
        title={query.hasFilter ? "No matching titles" : "No titles yet"}
        description={query.hasFilter ? "Try adjusting your filters or search query." : ""}
        action={query.hasFilter ? { label: "Reset filters", onClick: clearFilters } : undefined}
      />
    </InfiniteScroll>
  );
}
