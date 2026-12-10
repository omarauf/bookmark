import { useNavigate } from "@tanstack/react-router";
import { EmptyContent } from "@/components/empty-content";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { QueryError } from "@/components/query-error";
import { cn } from "@/lib/utils";
import { YoutubeCard } from "../card";
import { EmptyYoutube } from "../components/empty";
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
  const flatItems = query.data.pages.flatMap((page) => page.items);

  if (query.isEmptyDataset) {
    return (
      <div className={cn("py-4", className)}>
        <EmptyYoutube />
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
        style={{
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
        }}
      >
        {flatItems.map((item) => (
          <YoutubeCard key={item.id} youtube={item} />
        ))}
      </div>
    </InfiniteScroll>
  );
}
