import { createFileRoute } from "@tanstack/react-router";
import { PostSchemas } from "@workspace/contracts/views/post";
import { InstagramVirtualWindowPage } from "@/modules/post/playground/instagram-virtual-window-page";

export const Route = createFileRoute("/_authenticated/posts/instagram/virtual-window")({
  head: () => ({ meta: [{ title: "Instagram Virtual Window" }] }),
  component: InstagramVirtualWindowPage,
  validateSearch: PostSchemas.list.request,
});
