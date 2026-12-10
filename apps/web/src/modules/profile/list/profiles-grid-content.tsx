import { useNavigate } from "@tanstack/react-router";
import { User } from "lucide-react";
import { EmptyContent } from "@/components/empty-content";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { QueryError } from "@/components/query-error";
import { ProfileCard } from "../components/card";
import { useProfileQuery } from "../hooks/use-profile-query";
import { ProfilesGridLoadingState } from "./profiles-grid-loading-state";

type Props = {
  className?: string;
};

export function ProfilesGridContent({ className }: Props) {
  const query = useProfileQuery();
  const navigate = useNavigate({ from: "/profiles/" });

  const clearFilters = () => {
    void navigate({ search: { page: 1 } });
  };

  if (query.isPending) {
    return <ProfilesGridLoadingState />;
  }

  if (!query.data) {
    return (
      <QueryError
        title="Couldn't load profiles"
        error={query.error}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  }

  return (
    <InfiniteScroll
      onLoadMore={query.fetchNextPage}
      hasNextPage={query.hasNextPage}
      isFetchingNextPage={query.isFetchingNextPage}
      nextPageError={query.isFetchNextPageError ? query.error : null}
      className={className}
    >
      <div
        className="grid gap-4"
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}
      >
        {query.flatItems.map((profile) => (
          <ProfileCard key={profile.id} profile={profile} />
        ))}
      </div>

      <EmptyContent
        show={query.flatItems.length === 0}
        icon={User}
        title={query.hasFilter ? "No matching profiles" : "No profiles yet"}
        description={query.hasFilter ? "Try adjusting your filters or search query." : ""}
        action={query.hasFilter ? { label: "Reset filters", onClick: clearFilters } : undefined}
      />
    </InfiniteScroll>
  );
}
