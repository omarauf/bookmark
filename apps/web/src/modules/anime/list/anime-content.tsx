import { useSearch } from "@tanstack/react-router";
import { ContentSkeleton } from "@/components/content-skeleton";
import { EmptyContent } from "@/components/empty-content";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { QueryError } from "@/components/query-error";
import { AnimeCard } from "../card";
import { EmptyAnime } from "../components/empty";
import { useAnimeQuery } from "../hooks/use-anime-query";

export function AnimeContent() {
  const query = useAnimeQuery();
  const search = useSearch({ from: "/_authenticated/anime/" });
  if (query.isPending) return <ContentSkeleton />;
  if (!query.data)
    return (
      <QueryError
        title="Couldn't load anime"
        error={query.error}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  const flatItems = query.data.pages.flatMap((page) => page.items);
  if (flatItems.length === 0) {
    return search.q?.trim() || search.genre || search.year || search.minRating ? (
      <EmptyContent show title="No matches" description="Try adjusting your filters." />
    ) : (
      <EmptyAnime />
    );
  }

  return (
    <InfiniteScroll
      onLoadMore={query.fetchNextPage}
      hasNextPage={query.hasNextPage}
      isFetchingNextPage={query.isFetchingNextPage}
      nextPageError={query.isFetchNextPageError ? query.error : null}
      className="px-6 py-4"
    >
      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
        }}
      >
        {flatItems.map((item) => (
          <AnimeCard key={item.id} anime={item} />
        ))}
      </div>
    </InfiniteScroll>
  );
}
