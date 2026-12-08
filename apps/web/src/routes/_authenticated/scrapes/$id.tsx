import { createFileRoute } from "@tanstack/react-router";
import { ScrapeDetailPage } from "@/modules/scrapes/details/scrape-detail-page";

export const Route = createFileRoute("/_authenticated/scrapes/$id")({
  head: () => ({ meta: [{ title: "Scrape Details" }] }),
  component: ScrapeDetailPage,
});
