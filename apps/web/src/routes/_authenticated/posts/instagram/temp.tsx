import { createFileRoute } from "@tanstack/react-router";
import { VirtualListPage } from "@/modules/post/playground/virtual-list-page";

export const Route = createFileRoute("/_authenticated/posts/instagram/temp")({
  head: () => ({ meta: [{ title: "Virtual List Playground" }] }),
  component: VirtualListPage,
});
