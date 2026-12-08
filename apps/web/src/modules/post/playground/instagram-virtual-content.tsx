import { useInfiniteQuery } from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";
import { ContentSkeleton } from "@/components/content-skeleton";
import { EmptyContent } from "@/components/empty-content";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { QueryError } from "@/components/query-error";
import { orpc } from "@/integrations/orpc";

export function InstagramVirtualContent() {
  const search = useSearch({ from: "/_authenticated/posts/instagram/virtual" });
  const query = useInfiniteQuery(
    orpc.post.list.infiniteOptions({
      initialPageParam: 1,
      input: (page) => ({ ...search, page, perPage: 65, platform: "instagram" }),
      getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
    }),
  );
  if (query.isPending) return <ContentSkeleton />;
  if (!query.data)
    return (
      <QueryError
        title="Couldn't load posts"
        error={query.error}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  if (query.data.pages[0]?.total === 0)
    return <EmptyContent show title="No posts found" description="" />;

  return (
    <InfiniteScroll
      onLoadMore={query.fetchNextPage}
      hasNextPage={query.hasNextPage}
      isFetchingNextPage={query.isFetchingNextPage}
      nextPageError={query.isFetchNextPageError ? query.error : null}
      className="gap-4 px-4"
    >
      <p>Temp</p>
    </InfiniteScroll>
  );
}
