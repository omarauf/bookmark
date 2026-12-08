import { getRouteApi } from "@tanstack/react-router";
import { UserCircle } from "lucide-react";
import { Main } from "@/layout/main";
import { ProfileFilter } from "@/modules/profile/components/filter";
import { ProfilesGridContent } from "./profiles-grid-content";
import { ProfilesHeader } from "./profiles-header";
import { ProfilesTableContent } from "./profiles-table-content";
import { useProfiles } from "./use-profiles";

const Route = getRouteApi("/_authenticated/profiles/");

export function ProfilesPage() {
  const view = Route.useSearch({ select: (s) => s.view });

  return (
    <Main breadcrumbs={[{ label: "Profiles" }]} icon={UserCircle} className="p-0" layout="fixed">
      <ProfileFilter className="border-border/50 border-b px-4 py-3" />

      {view === "table" ? <ProfilesTableView /> : <ProfilesGridContent />}
    </Main>
  );
}

function ProfilesTableView() {
  const query = useProfiles();
  return (
    <>
      <ProfilesHeader totalCount={query.totalCount} />
      <ProfilesTableContent query={query} />
    </>
  );
}
