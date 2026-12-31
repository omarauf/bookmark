import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { useState } from "react";

type Page<T> = { items: T[]; total: number };
export type PagedQuery<T> = UseInfiniteQueryResult<InfiniteData<Page<T>>, Error>;

/** Joins the loaded pages and gives a FlatList what it needs to load more and to refresh. */
export function usePages<T extends { id: string }>(query: PagedQuery<T>) {
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } = query;
  const [refreshing, setRefreshing] = useState(false);

  // Items added on the server between two requests push others onto the next page a second time.
  const byId = new Map(data?.pages.flatMap((page) => page.items).map((item) => [item.id, item]));

  return {
    items: [...byId.values()],
    total: data?.pages.at(-1)?.total,
    listProps: {
      refreshing,
      onRefresh: async () => {
        setRefreshing(true);
        await refetch();
        setRefreshing(false);
      },
      onEndReachedThreshold: 1,
      onEndReached: () => {
        if (hasNextPage && !isFetchingNextPage) fetchNextPage();
      },
    },
  };
}
