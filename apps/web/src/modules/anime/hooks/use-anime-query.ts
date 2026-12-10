import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";
import { useCallback, useEffect } from "react";
import { orpc } from "@/integrations/orpc";

export function useAnimeQuery() {
  const search = useSearch({ from: "/_authenticated/anime/" });
  const queryClient = useQueryClient();

  const query = useInfiniteQuery(
    orpc.anime.list.infiniteOptions({
      initialPageParam: 1,
      input: (page) => ({ ...search, page, perPage: 40 }),
      getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
      refetchOnMount: false,
      refetchOnWindowFocus: false,
    }),
  );

  const resetInfiniteQueryPagination = useCallback(() => {
    const keys = orpc.anime.list.infiniteKey({
      initialPageParam: 1,
      input: (page) => ({ ...search, page, perPage: 40 }),
    });

    queryClient.setQueryData(keys, (oldData) => {
      if (!oldData) return undefined;
      return {
        ...oldData,
        pages: oldData.pages.slice(0, 1),
        pageParams: oldData.pageParams.slice(0, 1),
      };
    });
  }, [queryClient, search]);

  useEffect(() => {
    return () => resetInfiniteQueryPagination();
  }, [resetInfiniteQueryPagination]);

  const flatItems = query.data?.pages.flatMap((page) => page.items) ?? [];
  const hasFilter = search.q?.trim() || search.genre || search.year || search.minRating;

  const isSettled = query.isSuccess;
  const isEmpty = isSettled && flatItems.length === 0;
  const isEmptyDataset = isEmpty && search.page === 1 && !hasFilter;

  return {
    ...query,
    flatItems,
    hasFilter,
    isSettled,
    isEmpty,
    isEmptyDataset,
  };
}
