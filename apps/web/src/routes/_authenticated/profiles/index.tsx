import { createFileRoute, type SearchSchemaInput } from "@tanstack/react-router";
import { ProfileSchemas } from "@workspace/contracts/views/profile";
import type { input } from "zod";
import { ProfilesPage } from "@/modules/profile/list/profiles-page";

function validateSearch(
  search: SearchSchemaInput &
    input<typeof ProfileSchemas.list.request> & { view?: "card" | "table" },
) {
  const view = search.view === "card" || search.view === "table" ? search.view : "card";
  return { ...ProfileSchemas.list.request.parse(search), view };
}

export const Route = createFileRoute("/_authenticated/profiles/")({
  head: () => ({ meta: [{ title: "Profiles" }] }),
  component: ProfilesPage,
  validateSearch,
});
