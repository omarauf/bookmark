import { createFileRoute } from "@tanstack/react-router";
import { JobDetailPage } from "@/modules/jobs/detail/job-detail-page";

export const Route = createFileRoute("/_authenticated/jobs/$id")({
  head: () => ({ meta: [{ title: "Job Details" }] }),
  component: JobDetailPage,
});
