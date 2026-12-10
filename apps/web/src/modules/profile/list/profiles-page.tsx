import { getRouteApi } from "@tanstack/react-router";
import { UserCircle } from "lucide-react";
import { Main } from "@/layout/main";
import { ProfileFilter } from "@/modules/profile/components/filter";
import { ProfilesGridContent } from "./profiles-grid-content";
import { ProfilesTableContent } from "./profiles-table-content";

const Route = getRouteApi("/_authenticated/profiles/");

export function ProfilesPage() {
  const view = Route.useSearch({ select: (s) => s.view });

  return (
    <Main breadcrumbs={[{ label: "Profiles" }]} icon={UserCircle} className="px-0" layout="fixed">
      <ProfileFilter className="px-4" />

      {view === "table" ? (
        <ProfilesTableContent className="p-4" />
      ) : (
        <ProfilesGridContent className="p-4" />
      )}
    </Main>
  );
}
