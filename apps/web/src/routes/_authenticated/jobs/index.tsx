import { createFileRoute } from "@tanstack/react-router";
import { JobSchemas } from "@workspace/contracts/job";
import { JobsPage } from "@/modules/jobs/list/jobs-page";

export const Route = createFileRoute("/_authenticated/jobs/")({
  head: () => ({ meta: [{ title: "Jobs" }] }),
  component: JobsPage,
  validateSearch: JobSchemas.list.request,
});
