import { useSearch } from "@tanstack/react-router";
import { cn } from "cn";
import { EmptyContent } from "@/components/empty-content";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { QueryError } from "@/components/query-error";
import { EmptyPosts } from "../components/empty";
import { LoadingCards } from "../components/loading-cards";
import { useDisplaySettingsStore } from "../controls/display-setting-store";
import { usePostNavigation } from "../controls/use-post-navigation";
import { usePostQuery } from "../hooks/use-post-query";
import { PostGridFeed } from "./grid";
import { PostListFeed } from "./list";

type Props = {
  className?: string;
};

export function PostsContent({ className }: Props) {
  const postQuery = usePostQuery();

  const flatItems = postQuery.data?.pages.flatMap((page) => page.items);
  usePostNavigation(flatItems);

  const layout = useDisplaySettingsStore((s) => s.layout);
  const search = useSearch({ from: "/_authenticated/posts" });
  const hasFilters = !!(
    search.username ||
    search.collectionPath ||
    search.collectionPaths?.length ||
    search.collectionIds?.length ||
    search.tagIds?.length ||
    search.type ||
    search.from ||
    search.to
  );

  if (postQuery.isPending) {
    return (
      <div className={className}>
        <LoadingCards count={20} />
      </div>
    );
  }

  if (!postQuery.data) {
    return (
      <QueryError
        title="Couldn't load posts"
        error={postQuery.error}
        onRetry={() => void postQuery.refetch()}
        isRetrying={postQuery.isFetching}
      />
    );
  }

  const isEmpty = flatItems?.length === 0;

  return (
    <InfiniteScroll
      onLoadMore={postQuery.fetchNextPage}
      hasNextPage={postQuery.hasNextPage}
      isFetchingNextPage={postQuery.isFetchingNextPage}
      nextPageError={postQuery.isFetchNextPageError ? postQuery.error : null}
      className={cn("gap-4", className)}
    >
      {layout === "grid" ? <PostGridFeed posts={flatItems} /> : <PostListFeed posts={flatItems} />}

      <EmptyPosts isEmpty={isEmpty && !hasFilters} />
      <EmptyContent
        show={isEmpty && hasFilters}
        title="No matching posts"
        description="Try adjusting your filters."
      />
    </InfiniteScroll>
  );
}
