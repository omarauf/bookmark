import { useQuery } from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";
import { ContentSkeleton } from "@/components/content-skeleton";
import { EmptyContent } from "@/components/empty-content";
import { QueryError } from "@/components/query-error";
import { orpc } from "@/integrations/orpc";
import { EmptyCollections } from "../components/empty";
import { CollectionTable } from "../table";
import { RenderCollectionTree } from "../tree";

export function CollectionsContent() {
  const { search, view } = useSearch({ from: "/_authenticated/collections/" });
  const query = useQuery(orpc.collection.all.queryOptions({ input: { search } }));
  if (query.isPending) return <ContentSkeleton />;
  if (!query.data)
    return (
      <QueryError
        title="Couldn't load collections"
        error={query.error}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  if (query.data.length === 0) {
    return search?.trim() ? (
      <EmptyContent show title="No matching collections" description="Try a different search." />
    ) : (
      <EmptyCollections />
    );
  }
  return view === "tree" ? (
    <RenderCollectionTree collections={query.data} />
  ) : (
    <CollectionTable collections={query.data} />
  );
}
