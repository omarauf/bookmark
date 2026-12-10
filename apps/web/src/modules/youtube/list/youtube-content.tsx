import { useNavigate } from "@tanstack/react-router";
import { EmptyContent } from "@/components/empty-content";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { QueryError } from "@/components/query-error";
import { YoutubeCard } from "../card";
import { useYoutubeQuery } from "../hooks/use-youtube-query";
import { YoutubeLoadingState } from "./youtube-loading-state";

type Props = {
  className?: string;
};

export function YoutubeContent({ className }: Props) {
  const query = useYoutubeQuery();
  const navigate = useNavigate({ from: "/youtube/" });

  const clearFilters = () => {
    void navigate({
      search: (previous) => ({ ...previous, q: undefined, downloadStatus: undefined, page: 1 }),
    });
  };

  if (query.isPending) {
    return <YoutubeLoadingState className={className} />;
  }

  if (!query.data) {
    return (
      <QueryError
        title="Couldn't load videos"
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
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}
      >
        {query.flatItems.map((item) => (
          <YoutubeCard key={item.id} youtube={item} />
        ))}
      </div>

      <EmptyContent
        show={query.flatItems.length === 0}
        title={query.hasFilter ? "No matching videos" : "No videos yet"}
        description={query.hasFilter ? "Try adjusting your filters or search query." : ""}
        action={query.hasFilter ? { label: "Reset filters", onClick: clearFilters } : undefined}
      />
    </InfiniteScroll>
  );
}
