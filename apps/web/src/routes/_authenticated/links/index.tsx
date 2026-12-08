import { createFileRoute, type SearchSchemaInput } from "@tanstack/react-router";
import { LinkSchemas } from "@workspace/contracts/views/link";
import type { input } from "zod";
import { LinksPage } from "@/modules/link/links-page";

function validateSearch(
  search: SearchSchemaInput & input<typeof LinkSchemas.list.request> & { view?: "table" | "tree" },
) {
  if (search.view === "table") {
    const parsed = LinkSchemas.list.request.safeParse(search);
    if (parsed.success) return { ...parsed.data, view: "table" as const };
  }
  return { ...LinkSchemas.tree.request.parse(search), view: "tree" as const };
}

export const Route = createFileRoute("/_authenticated/links/")({
  head: () => ({ meta: [{ title: "Links" }] }),
  component: LinksPage,
  validateSearch,
});
