import { createFileRoute } from "@tanstack/react-router";
import { AnimeSchemas } from "@workspace/contracts/views/anime";
import { AnimePage } from "@/modules/anime/list/anime-page";

export const Route = createFileRoute("/_authenticated/anime/")({
  head: () => ({ meta: [{ title: "Anime" }] }),
  component: AnimePage,
  validateSearch: AnimeSchemas.list.request,
});
