import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { useEffect } from "react";
import { orpc } from "@/integrations/orpc";

const route = getRouteApi("/_authenticated/links/");

export function useLinks() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const queryClient = useQueryClient();
  if (search.view !== "table") throw new Error("Link table requires view=table");
  const input = search;
  const { data, error, isPending, isFetching, refetch, isSuccess, isPlaceholderData } = useQuery({
    ...orpc.link.list.queryOptions({ input }),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });
  const isSettled = isSuccess && !isPlaceholderData;
  const totalCount = data?.total;
  const totalPages = data?.totalPages ?? 0;
  const hasNextPage = isSettled && !!data?.hasNextPage;
  const isEmptyDataset =
    isSettled && totalCount === 0 && input.page === 1 && !(input.q || input.domain || input.path);

  useEffect(() => {
    if (hasNextPage) {
      void queryClient.prefetchQuery(
        orpc.link.list.queryOptions({
          input: { ...input, page: input.page + 1 },
          staleTime: 15_000,
        }),
      );
    }
  }, [hasNextPage, queryClient, input]);

  useEffect(() => {
    const lastPage = Math.max(1, totalPages);
    if (isSettled && input.page > lastPage) {
      void navigate({ search: (prev) => ({ ...prev, page: lastPage }), replace: true });
    }
  }, [input.page, isSettled, navigate, totalPages]);

  return {
    data,
    error,
    isPending,
    isFetching,
    refetch,
    totalCount,
    totalPages,
    isEmptyDataset,
    perPage: input.perPage,
  };
}
