import { createFileRoute } from "@tanstack/react-router";
import { ImdbSchemas } from "@workspace/contracts/views/imdb";
import { ImdbPage } from "@/modules/imdb/list/imdb-page";

export const Route = createFileRoute("/_authenticated/imdb/")({
  head: () => ({ meta: [{ title: "IMDb" }] }),
  component: ImdbPage,
  validateSearch: ImdbSchemas.list.request,
});
