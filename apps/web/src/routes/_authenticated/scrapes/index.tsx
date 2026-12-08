import { createFileRoute } from "@tanstack/react-router";
import { ScrapeSchemas } from "@workspace/contracts/scrape";
import { ScrapesPage } from "@/modules/scrapes/list/scrapes-page";

export const Route = createFileRoute("/_authenticated/scrapes/")({
  head: () => ({ meta: [{ title: "Scrapes" }] }),
  component: ScrapesPage,
  validateSearch: ScrapeSchemas.list.request,
});
