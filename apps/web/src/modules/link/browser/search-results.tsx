import { useInfiniteQuery } from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { QueryError } from "@/components/query-error";
import { orpc } from "@/integrations/orpc";
import { LinkCard } from "../components/link-card";
import { LinkContextMenu } from "../components/link-context-menu";
import { LinkSkeletons } from "../components/link-skeleton";
import { SearchEmpty } from "../components/search-empty";

export function SearchResults() {
  const q = useSearch({ from: "/_authenticated/links/", select: (s) => s.q });

  const query = useInfiniteQuery(
    orpc.link.list.infiniteOptions({
      initialPageParam: 1,
      input: (page) => ({ q, page, perPage: 40 }),
      getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
    }),
  );

  if (query.isPending) return <LinkSkeletons folderCount={0} linkCount={12} className="px-4" />;

  if (!query.data)
    return (
      <QueryError
        title="Couldn't load links"
        error={query.error}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  const flatItems = query.data.pages.flatMap((page) => page.items);

  const isEmpty = flatItems.length === 0;

  return (
    <InfiniteScroll
      onLoadMore={query.fetchNextPage}
      hasNextPage={query.hasNextPage}
      isFetchingNextPage={query.isFetchingNextPage}
      nextPageError={query.isFetchNextPageError ? query.error : null}
      className="p-4"
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {flatItems.map((link) => (
          <LinkContextMenu key={link.id} item={{ type: "link", link }}>
            <LinkCard link={link} />
          </LinkContextMenu>
        ))}
      </div>

      {isEmpty && q && <SearchEmpty query={q} />}
    </InfiniteScroll>
  );
}
