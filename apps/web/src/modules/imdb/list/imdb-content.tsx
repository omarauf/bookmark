import { useSearch } from "@tanstack/react-router";
import { ContentSkeleton } from "@/components/content-skeleton";
import { EmptyContent } from "@/components/empty-content";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { QueryError } from "@/components/query-error";
import { ImdbCard } from "../card";
import { EmptyImdb } from "../components/empty";
import { useImdbQuery } from "../hooks/use-imdb-query";

export function ImdbContent() {
  const query = useImdbQuery();
  const search = useSearch({ from: "/_authenticated/imdb/" });
  if (query.isPending) return <ContentSkeleton />;
  if (!query.data)
    return (
      <QueryError
        title="Couldn't load IMDb titles"
        error={query.error}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  const flatItems = query.data.pages.flatMap((page) => page.items);
  if (flatItems.length === 0) {
    return search.q?.trim() || search.genre || search.year || search.minRating || search.kind ? (
      <EmptyContent show title="No matches" description="Try adjusting your filters." />
    ) : (
      <EmptyImdb />
    );
  }

  return (
    <InfiniteScroll
      onLoadMore={query.fetchNextPage}
      hasNextPage={query.hasNextPage}
      isFetchingNextPage={query.isFetchingNextPage}
      nextPageError={query.isFetchNextPageError ? query.error : null}
      className="py-4"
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
