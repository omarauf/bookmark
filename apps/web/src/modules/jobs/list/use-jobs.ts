import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { useEffect } from "react";
import { orpc } from "@/integrations/orpc";

const route = getRouteApi("/_authenticated/jobs/");

export function useJobs() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const queryClient = useQueryClient();
  const input = search;
  const { data, error, isPending, isFetching, refetch, isSuccess, isPlaceholderData } = useQuery({
    ...orpc.job.list.queryOptions({ input }),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });
  const isSettled = isSuccess && !isPlaceholderData;
  const totalCount = data?.total;
  const totalPages = data?.totalPages ?? 0;
  const hasNextPage = isSettled && !!data?.hasNextPage;
  const isEmptyDataset =
    isSettled &&
    totalCount === 0 &&
    input.page === 1 &&
    !(input.type || input.types?.length || input.status || input.resourceType || input.resourceId);

  useEffect(() => {
    if (hasNextPage) {
      void queryClient.prefetchQuery(
        orpc.job.list.queryOptions({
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
