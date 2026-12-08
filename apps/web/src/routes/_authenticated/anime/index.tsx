import { createFileRoute, type SearchSchemaInput } from "@tanstack/react-router";
import { AnimeSchemas } from "@workspace/contracts/views/anime";
import type { input } from "zod";
import { AnimePage } from "@/modules/anime/list/anime-page";

function validateSearch(
  search: SearchSchemaInput &
    input<typeof AnimeSchemas.list.request> & { mode?: "view" | "update" },
) {
  const mode = search.mode === "view" || search.mode === "update" ? search.mode : undefined;
  return { ...AnimeSchemas.list.request.parse(search), mode };
}

export const Route = createFileRoute("/_authenticated/anime/")({
  head: () => ({ meta: [{ title: "Anime" }] }),
  component: AnimePage,
  validateSearch,
});
