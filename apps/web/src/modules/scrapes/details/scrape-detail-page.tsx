import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { orpc } from "@/integrations/orpc";
import { Main } from "@/layout/main";
import { ScrapeContent } from "./content";
import { ScrapeMetric } from "./metric";

export function ScrapeDetailPage() {
  const { id } = getRouteApi("/_authenticated/scrapes/$id").useParams();

  const query = useQuery(orpc.scrape.get.queryOptions({ input: { id } }));
  const scrape = query.data;

  return (
    <Main
      layout="fixed"
      breadcrumbs={[{ label: "Scrapes", value: "/scrapes" }, { label: "Details" }]}
      className="flex flex-col gap-4"
    >
      <PageHeader
        header={scrape ? `Scrape ${scrape.filename}` : "Loading..."}
        backTo="/scrapes"
        action={
          scrape ? (
            <div className="flex items-center gap-4">
              <Badge>{scrape.platform}</Badge>
              <Badge variant={scrape.processedAt ? "outline" : "destructive"}>
                {scrape.processedAt && <Check className="size-4" />}
                {scrape.processedAt ? "Processed" : "Unprocessed"}
              </Badge>
            </div>
          ) : (
            <h1 className="font-medium text-lg">Scrape Details</h1>
          )
        }
      />

      <ScrapeMetric query={query} />

      <ScrapeContent id={id} platform={scrape?.platform} />
    </Main>
  );
}
