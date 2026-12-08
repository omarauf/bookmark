import { createFileRoute } from "@tanstack/react-router";
import { JobSchemas } from "@workspace/contracts/job";
import { DownloadsPage } from "@/modules/download-task/list/downloads-page";

export const Route = createFileRoute("/_authenticated/jobs/downloads")({
  head: () => ({ meta: [{ title: "Downloads" }] }),
  validateSearch: JobSchemas.list.request,
  component: DownloadsPage,
});
