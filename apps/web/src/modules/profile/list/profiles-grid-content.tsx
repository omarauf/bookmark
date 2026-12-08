import { useSearch } from "@tanstack/react-router";
import { User } from "lucide-react";
import { ContentSkeleton } from "@/components/content-skeleton";
import { EmptyContent } from "@/components/empty-content";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { QueryError } from "@/components/query-error";
import { ProfileCard } from "../components/card";
import { useProfileQuery } from "../hooks/use-profile-query";

export function ProfilesGridContent() {
  const query = useProfileQuery();

  const { platform, username } = useSearch({ from: "/_authenticated/profiles/" });
  if (query.isPending) return <ContentSkeleton />;
  if (!query.data)
    return (
      <QueryError
        title="Couldn't load profiles"
        error={query.error}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  const flatItems = query.data.pages.flatMap((page) => page.items);
  const hasFilter = !!(platform || username?.trim());

  return (
    <InfiniteScroll
      onLoadMore={query.fetchNextPage}
      hasNextPage={query.hasNextPage}
      isFetchingNextPage={query.isFetchingNextPage}
      nextPageError={query.isFetchNextPageError ? query.error : null}
      className="gap-4 p-4"
    >
      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
        }}
      >
        {flatItems.map((profile) => (
          <ProfileCard key={profile.id} profile={profile} />
        ))}
      </div>

      <EmptyContent
        show={flatItems.length === 0}
        icon={User}
        title={hasFilter ? "No matching profiles" : "No profiles yet"}
        description={hasFilter ? "Try adjusting your filters or search query." : ""}
      />
    </InfiniteScroll>
  );
}
