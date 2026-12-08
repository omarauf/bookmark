import { createFileRoute, type SearchSchemaInput } from "@tanstack/react-router";
import { ImdbSchemas } from "@workspace/contracts/views/imdb";
import type { input } from "zod";
import { ImdbPage } from "@/modules/imdb/list/imdb-page";

function validateSearch(
  search: SearchSchemaInput & input<typeof ImdbSchemas.list.request> & { mode?: "view" | "update" },
) {
  const mode = search.mode === "view" || search.mode === "update" ? search.mode : undefined;
  return { ...ImdbSchemas.list.request.parse(search), mode };
}

export const Route = createFileRoute("/_authenticated/imdb/")({
  head: () => ({ meta: [{ title: "IMDB" }] }),
  component: ImdbPage,
  validateSearch,
});
