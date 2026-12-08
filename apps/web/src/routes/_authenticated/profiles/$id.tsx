import { createFileRoute } from "@tanstack/react-router";
import { ProfileDetailPage } from "@/modules/profile/detail/profile-detail-page";

export const Route = createFileRoute("/_authenticated/profiles/$id")({
  head: () => ({ meta: [{ title: "Profile Details" }] }),
  component: ProfileDetailPage,
});
