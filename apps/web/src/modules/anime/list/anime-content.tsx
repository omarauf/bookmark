import { useNavigate } from "@tanstack/react-router";
import { EmptyContent } from "@/components/empty-content";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { QueryError } from "@/components/query-error";
import { AnimeCard } from "../card";
import { useAnimeQuery } from "../hooks/use-anime-query";
import { AnimeLoadingState } from "./anime-loading-state";

type Props = {
  className?: string;
};

export function AnimeContent({ className }: Props) {
  const query = useAnimeQuery();
  const navigate = useNavigate({ from: "/anime/" });

  const clearFilters = () => {
    void navigate({ search: { page: 1 } });
  };

  if (query.isPending) {
    return <AnimeLoadingState className={className} />;
  }

  if (!query.data) {
    return (
      <QueryError
        title="Couldn't load anime"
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
          <AnimeCard key={item.id} anime={item} />
        ))}
      </div>

      <EmptyContent
        show={query.flatItems.length === 0}
        title={query.hasFilter ? "No matching anime" : "No anime yet"}
        description={query.hasFilter ? "Try adjusting your filters or search query." : ""}
        action={query.hasFilter ? { label: "Reset filters", onClick: clearFilters } : undefined}
      />
    </InfiniteScroll>
  );
}
