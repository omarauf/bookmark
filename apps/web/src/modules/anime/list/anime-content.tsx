import { useNavigate } from "@tanstack/react-router";
import { EmptyContent } from "@/components/empty-content";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { QueryError } from "@/components/query-error";
import { cn } from "@/lib/utils";
import { AnimeCard } from "../card";
import { EmptyAnime } from "../components/empty";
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

  const flatItems = query.data.pages.flatMap((page) => page.items);

  if (query.isEmptyDataset) {
    return (
      <div className={cn("py-4", className)}>
        <EmptyAnime />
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
          action={{ label: "Reset filters", onClick: clearFilters }}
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
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))" }}
      >
        {flatItems.map((item) => (
          <AnimeCard key={item.id} anime={item} />
        ))}
      </div>
    </InfiniteScroll>
  );
}
